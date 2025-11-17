
import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Stand, View, UserDataStore, RatingData, PendingSubmission, RatingCriteria, UserRating } from './types';
import { STANDS, RATING_CRITERIA_DEFINITIONS, SCHOOL_LOGO_URL } from './constants';
import { sendToGoogleSheets, testConnection } from './services/apiService';
import LoginPage from './components/LoginPage';
import RatingPage from './components/RatingPage';

// --- Helper Functions ---
const calculateAverageRating = (rating: RatingCriteria) => {
    const total = Object.values(rating).reduce((sum, val) => sum + val, 0);
    return total / Object.values(rating).length;
};

// --- Child Components defined in App.tsx for simplicity ---

const Alert: React.FC<{ message: string; type: string; onDismiss: () => void; }> = ({ message, type, onDismiss }) => {
    const baseClasses = "fixed top-5 right-5 z-50 p-4 rounded-md shadow-lg text-white max-w-sm animate-slide-in";
    const typeClasses = {
        success: "bg-green-500",
        info: "bg-blue-500",
        warning: "bg-yellow-500",
        danger: "bg-red-500",
    }[type] || "bg-gray-500";

    useEffect(() => {
        const timer = setTimeout(onDismiss, 4000);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div className={`${baseClasses} ${typeClasses}`}>
            {message}
            <button onClick={onDismiss} className="absolute top-2 right-2 text-lg">&times;</button>
        </div>
    );
};

const LoadingSpinner: React.FC<{ text: string }> = ({ text }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center z-[9999]">
        <div className="w-16 h-16 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
        <p className="mt-4 text-white font-semibold">{text}</p>
    </div>
);

// --- Main App Component ---

export default function App() {
    // --- State Management ---
    const [currentUser, setCurrentUser] = useState<string | null>(null);
    const [userData, setUserData] = useState<UserDataStore>({});
    const [pendingSubmissions, setPendingSubmissions] = useState<PendingSubmission[]>([]);
    const [view, setView] = useState<View>('login');
    const [selectedStand, setSelectedStand] = useState<Stand | null>(null);
    const [loading, setLoading] = useState({ show: false, text: '' });
    const [alert, setAlert] = useState<{ show: boolean, message: string, type: string }>({ show: false, message: '', type: 'info' });
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // --- Effects ---

    // Load data from localStorage on initial render
    useEffect(() => {
        try {
            const storedUserData = JSON.parse(localStorage.getItem('bazaarRatings') || '{}');
            const storedPending = JSON.parse(localStorage.getItem('pendingSubmissions') || '[]');
            const lastUser = localStorage.getItem('lastUser');
            setUserData(storedUserData);
            setPendingSubmissions(storedPending);
            if (lastUser && storedUserData[lastUser]) {
                handleLogin(lastUser);
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
        }
    }, []);

    // Handle online/offline status changes
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            showAlert('Koneksi internet tersedia', 'success');
            processPendingSubmissions();
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [pendingSubmissions]); // eslint-disable-line react-hooks/exhaustive-deps

    // --- Data Handlers ---

    const showAlert = (message: string, type: string) => {
        setAlert({ show: true, message, type });
    };

    const handleLogin = (email: string) => {
        setCurrentUser(email);
        setUserData(prev => {
            const updated = { ...prev };
            if (!updated[email]) {
                updated[email] = { ratings: {}, lastActivity: new Date().toISOString() };
            }
            localStorage.setItem('bazaarRatings', JSON.stringify(updated));
            return updated;
        });
        localStorage.setItem('lastUser', email);
        setView('stands');
    };
    
    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('lastUser');
        setView('login');
        showAlert('Anda telah logout!', 'info');
    };

    const handleSelectStand = (stand: Stand) => {
        setSelectedStand(stand);
        setView('rating');
    };

    const handleRatingSubmit = async (ratings: RatingCriteria) => {
        if (!currentUser || !selectedStand) return;

        setLoading({ show: true, text: 'Menyimpan penilaian...' });

        const ratingData: RatingData = {
            email: currentUser,
            standId: selectedStand.id,
            standName: selectedStand.name,
            jurusan: selectedStand.jurusan,
            category: selectedStand.category,
            ratings: ratings,
            average: calculateAverageRating(ratings),
            timestamp: new Date().toISOString(),
            sekolah: "SMK Negeri 1 Purbalingga",
        };

        const newRating: UserRating = { ...ratingData, synced: false };

        // Save locally first
        const updatedUserData = { ...userData };
        updatedUserData[currentUser].ratings[selectedStand.id] = newRating;
        updatedUserData[currentUser].lastActivity = new Date().toISOString();
        setUserData(updatedUserData);
        localStorage.setItem('bazaarRatings', JSON.stringify(updatedUserData));

        try {
            await sendToGoogleSheets(ratingData);
            updatedUserData[currentUser].ratings[selectedStand.id].synced = true;
            setUserData({ ...updatedUserData });
            localStorage.setItem('bazaarRatings', JSON.stringify(updatedUserData));
            showAlert(`Penilaian untuk ${selectedStand.name} berhasil disimpan!`, 'success');
        } catch (error) {
            const newPending: PendingSubmission = {
                ...ratingData,
                retryCount: 0,
                lastTry: new Date().toISOString(),
                created: new Date().toISOString(),
            };
            const updatedPending = [...pendingSubmissions, newPending];
            setPendingSubmissions(updatedPending);
            localStorage.setItem('pendingSubmissions', JSON.stringify(updatedPending));
            showAlert(`Penilaian disimpan offline. Akan disinkronkan nanti.`, 'info');
        } finally {
            setLoading({ show: false, text: '' });
            setView('stands');
            setSelectedStand(null);
        }
    };

    const processPendingSubmissions = useCallback(async () => {
        if (pendingSubmissions.length === 0 || !isOnline) return;

        setLoading({ show: true, text: `Menyinkronkan ${pendingSubmissions.length} data...` });
        
        let remainingSubmissions = [...pendingSubmissions];
        let successfulSyncs = 0;

        for (const item of pendingSubmissions) {
            try {
                await sendToGoogleSheets(item);
                // Mark as synced in user data
                setUserData(prev => {
                    const updated = { ...prev };
                    if (updated[item.email] && updated[item.email].ratings[item.standId]) {
                        updated[item.email].ratings[item.standId].synced = true;
                    }
                    localStorage.setItem('bazaarRatings', JSON.stringify(updated));
                    return updated;
                });
                // Remove from pending list
                remainingSubmissions = remainingSubmissions.filter(p => p.timestamp !== item.timestamp);
                successfulSyncs++;
            } catch (error) {
                console.error('Gagal sync item:', item, error);
            }
        }

        setPendingSubmissions(remainingSubmissions);
        localStorage.setItem('pendingSubmissions', JSON.stringify(remainingSubmissions));
        setLoading({ show: false, text: '' });

        if (successfulSyncs > 0) {
            showAlert(`${successfulSyncs} data berhasil disinkronkan!`, 'success');
        }
        if (successfulSyncs < pendingSubmissions.length) {
            showAlert(`${pendingSubmissions.length - successfulSyncs} data gagal disinkronkan.`, 'warning');
        }

    }, [pendingSubmissions, isOnline]);

    const handleTestConnection = async () => {
        setLoading({show: true, text: 'Testing connection...'});
        const isConnected = await testConnection();
        setLoading({show: false, text: ''});
        if (isConnected) {
            showAlert('Koneksi ke Google Sheets BERHASIL!', 'success');
        } else {
            showAlert('Koneksi ke Google Sheets GAGAL. Cek console.', 'danger');
        }
    }

    // --- Render Logic ---

    const renderContent = () => {
        switch (view) {
            case 'login':
                return <LoginPage onLogin={handleLogin} />;
            case 'rating':
                return selectedStand && <RatingPage stand={selectedStand} onBack={() => setView('stands')} onSubmit={handleRatingSubmit} />;
            case 'charts':
                return <ChartsPage userRatings={userData[currentUser!]?.ratings || {}} onBack={() => setView('stands')} />;
            case 'stands':
            default:
                return (
                  <MainPage
                    currentUser={currentUser!}
                    userRatings={userData[currentUser!]?.ratings || {}}
                    pendingCount={pendingSubmissions.length}
                    isOnline={isOnline}
                    onLogout={handleLogout}
                    onSelectStand={handleSelectStand}
                    onViewCharts={() => setView('charts')}
                    onSync={processPendingSubmissions}
                    onTestConnection={handleTestConnection}
                  />
                );
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen">
            {loading.show && <LoadingSpinner text={loading.text} />}
            {alert.show && <Alert message={alert.message} type={alert.type} onDismiss={() => setAlert({ ...alert, show: false })} />}
            {renderContent()}
        </div>
    );
}

// --- Page Components ---

const SchoolHeader = () => (
    <div className="bg-gradient-to-br from-indigo-700 to-purple-800 text-white rounded-xl shadow-lg p-6 mb-8">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-center text-center md:text-left gap-6">
            <img src={SCHOOL_LOGO_URL} alt="Logo SMK" className="w-24 h-24 object-contain bg-white p-2 rounded-full shadow-lg"/>
            <div>
                <h1 className="text-3xl md:text-4xl font-bold">SMK NEGERI 1 PURBALINGGA</h1>
                <p className="text-lg text-indigo-200">"Smart Innovative"</p>
            </div>
        </div>
    </div>
);

const MainPage: React.FC<{
    currentUser: string;
    userRatings: { [standId: number]: UserRating };
    pendingCount: number;
    isOnline: boolean;
    onLogout: () => void;
    onSelectStand: (stand: Stand) => void;
    onViewCharts: () => void;
    onSync: () => void;
    onTestConnection: () => void;
}> = ({ currentUser, userRatings, pendingCount, isOnline, onLogout, onSelectStand, onViewCharts, onSync, onTestConnection }) => {
    
    const ratedCount = Object.keys(userRatings).length;
    const totalCount = STANDS.length;
    // FIX: Explicitly typed the 'sum' accumulator in reduce, as its type was being incorrectly inferred to 'unknown' which caused an arithmetic error.
    const overallAvg = Object.values(userRatings).reduce((sum: number, r: UserRating) => sum + r.average, 0) / ratedCount || 0;

    const stats = [
        { label: 'Total Stand', value: totalCount, color: 'from-blue-500 to-blue-600' },
        { label: 'Sudah Dinilai', value: ratedCount, color: 'from-green-500 to-green-600' },
        { label: 'Belum Dinilai', value: totalCount - ratedCount, color: 'from-yellow-500 to-yellow-600' },
        { label: 'Rating Rata-rata', value: overallAvg.toFixed(1), color: 'from-pink-500 to-pink-600' },
    ];

    return (
        <div className="container mx-auto p-4 md:p-6">
            <SchoolHeader />
            <header className="text-center mb-6">
                <h1 className="text-4xl font-bold text-gray-800">Apresiasi Bazar Entrepreneurship</h1>
                <p className="text-gray-600 mt-2">Login sebagai: <span className="font-semibold text-indigo-600">{currentUser}</span></p>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                    <button onClick={onLogout} className="px-3 py-1 bg-red-500 text-white rounded-md text-sm shadow hover:bg-red-600 transition">Logout</button>
                    <button onClick={onViewCharts} className="px-3 py-1 bg-cyan-500 text-white rounded-md text-sm shadow hover:bg-cyan-600 transition">Lihat Grafik</button>
                    <button onClick={onSync} disabled={pendingCount === 0} className="px-3 py-1 bg-orange-500 text-white rounded-md text-sm shadow hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                        Sync Data ({pendingCount})
                    </button>
                    <button onClick={onTestConnection} className="px-3 py-1 bg-teal-500 text-white rounded-md text-sm shadow hover:bg-teal-600 transition">Test Koneksi</button>
                </div>
            </header>

            {/* Stats Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {stats.map(stat => (
                    <div key={stat.label} className={`text-white p-4 rounded-xl shadow-lg bg-gradient-to-br ${stat.color}`}>
                        <h5 className="font-semibold text-sm opacity-90">{stat.label}</h5>
                        <h3 className="text-3xl font-bold">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Stand List */}
            <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                <div className="p-5 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
                    <h4 className="text-xl font-bold">Daftar Stand Bazaar</h4>
                </div>
                <div>
                    {STANDS.map(stand => {
                        const rating = userRatings[stand.id];
                        const isRated = !!rating;
                        const isSynced = rating?.synced;

                        return (
                            <div key={stand.id} className={`grid grid-cols-3 md:grid-cols-4 gap-4 items-center p-4 border-b border-gray-200 last:border-b-0 transition-colors ${isRated ? 'bg-green-50' : 'hover:bg-gray-50'}`}>
                                <div className="col-span-2 md:col-span-2">
                                    <strong className="text-gray-800">{stand.name}</strong>
                                    <p className="text-sm text-gray-500">{stand.jurusan}</p>
                                    {!isSynced && isRated && <div className="text-xs text-yellow-600 font-semibold mt-1">⚠️ Belum sync</div>}
                                </div>
                                <div className="text-right md:text-center">
                                    {isRated ? (
                                        <div>
                                            <span className="inline-block bg-green-200 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">✓ Dinilai</span>
                                            <div className="font-bold text-yellow-500 mt-1">{rating.average.toFixed(1)} ★</div>
                                        </div>
                                    ) : (
                                        <button onClick={() => onSelectStand(stand)} className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition transform hover:scale-105 text-sm">
                                            Beri Nilai
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sync Status Footer */}
            {pendingCount > 0 && (
                <div className={`fixed bottom-5 right-5 p-3 rounded-lg shadow-xl text-sm font-semibold text-white ${isOnline ? 'bg-blue-500' : 'bg-red-500'}`}>
                    {isOnline ? `Online | ${pendingCount} data pending` : `Offline | ${pendingCount} data pending`}
                </div>
            )}
        </div>
    );
};

const ChartsPage: React.FC<{
    userRatings: { [standId: number]: UserRating };
    onBack: () => void;
}> = ({ userRatings, onBack }) => {
    // Jurusan Averages
    const jurusanTotals: { [key: string]: { total: number, count: number } } = {};
    STANDS.forEach(stand => {
        if (!jurusanTotals[stand.category]) jurusanTotals[stand.category] = { total: 0, count: 0 };
        const rating = userRatings[stand.id];
        if (rating) {
            jurusanTotals[stand.category].total += rating.average;
            jurusanTotals[stand.category].count++;
        }
    });
    const jurusanData = Object.entries(jurusanTotals)
        .filter(([, data]) => data.count > 0)
        .map(([name, data]) => ({ name, 'Rating Rata-rata': data.total / data.count }));

    // Criteria Averages
    const criteriaTotals: { [key in keyof RatingCriteria]: { total: number, count: number } } = { stand: {total:0, count:0}, pelayanan: {total:0, count:0}, konten: {total:0, count:0}, rasa: {total:0, count:0} };
    // FIX: Add type annotation for 'r' to resolve type inference issue with Object.values.
    Object.values(userRatings).forEach((r: UserRating) => {
        (Object.keys(r.ratings) as Array<keyof RatingCriteria>).forEach(key => {
            criteriaTotals[key].total += r.ratings[key];
            criteriaTotals[key].count++;
        });
    });
    const criteriaData = RATING_CRITERIA_DEFINITIONS.map(def => ({
        subject: def.label,
        A: criteriaTotals[def.key].count > 0 ? criteriaTotals[def.key].total / criteriaTotals[def.key].count : 0,
        fullMark: 5,
    }));

    // Ranking Data
    // FIX: Add type annotations for 'a', 'b', and 'r' to resolve type inference issues.
    const rankingData = Object.values(userRatings)
        .sort((a: UserRating, b: UserRating) => b.average - a.average)
        .map((r: UserRating) => ({ name: r.standName, 'Rating': r.average }));

    return (
        <div className="container mx-auto p-4 md:p-6">
            <button onClick={onBack} className="flex items-center gap-2 mb-4 text-gray-600 hover:text-indigo-600 transition">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                Kembali
            </button>
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Grafik Statistik Penilaian</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="font-semibold text-center mb-4">Rating Rata-rata per Jurusan</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={jurusanData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis domain={[0, 5]} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="Rating Rata-rata" fill="#8884d8" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="font-semibold text-center mb-4">Distribusi Rating per Kriteria</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={criteriaData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" />
                            <PolarRadiusAxis angle={30} domain={[0, 5]} />
                            <Radar name="Rata-rata" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="font-semibold text-center mb-4">Ranking Stand Berdasarkan Rating</h3>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={rankingData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" domain={[0, 5]} />
                        <YAxis type="category" dataKey="name" width={100} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Rating" fill="#82ca9d" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};