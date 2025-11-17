
export interface Stand {
  id: number;
  name: string;
  jurusan: string;
  description: string;
  category: string;
}

export interface RatingCriteria {
  stand: number;
  pelayanan: number;
  konten: number;
  rasa: number;
}

export interface RatingData {
  email: string;
  standId: number;
  standName: string;
  jurusan: string;
  category: string;
  ratings: RatingCriteria;
  average: number;
  timestamp: string;
  sekolah: "SMK Negeri 1 Purbalingga";
}

export interface UserRating extends RatingData {
  synced: boolean;
}

export interface UserData {
  ratings: { [standId: number]: UserRating };
  lastActivity: string;
}

export interface UserDataStore {
  [email: string]: UserData;
}

export interface PendingSubmission extends RatingData {
  retryCount: number;
  lastTry: string;
  created: string;
}

export type View = 'login' | 'stands' | 'rating' | 'charts';
