export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
}

export interface FirestoreDocument {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}