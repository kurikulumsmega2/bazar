
import { GOOGLE_SCRIPT_URL } from '../constants';
import { RatingData } from '../types';

export const sendToGoogleSheets = async (data: RatingData) => {
    if (!navigator.onLine) {
        throw new Error('Tidak ada koneksi internet');
    }
    
    try {
        const payload = {
            action: 'submit',
            data: JSON.stringify(data)
        };

        const formData = new URLSearchParams();
        Object.keys(payload).forEach(key => {
            formData.append(key, (payload as any)[key]);
        });

        // We use 'no-cors' mode to submit data to Google Apps Script.
        // This is a "fire and forget" approach. We won't get a response back,
        // but it avoids CORS issues that are common with Apps Script web apps
        // if they are not specifically configured to handle pre-flight requests.
        // We assume the submission is successful if fetch() does not throw a network error.
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors', // Changed from 'cors' to prevent CORS errors.
        });
        
        return { status: 'success', message: 'Data dikirim.' };
        
    } catch (error) {
        console.error('Error sending to Google Sheets:', error);
        // The error here will most likely be a network error if the user is offline,
        // even if navigator.onLine was true initially.
        throw error;
    }
};

export const testConnection = async (): Promise<boolean> => {
    try {
        // GET requests to Google Apps Script are generally easier to handle regarding CORS.
        // We expect the script's doGet to return a JSON response with appropriate headers.
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=test&t=${Date.now()}`);
        const result = await response.json();
        return result.status === 'success';
    } catch (error) {
        console.error('Test connection failed:', error);
        return false;
    }
};
