'use server';

import { adminDb } from '@/lib/firebase';
import { FieldValue } from 'firebase-admin/firestore';

export interface Score {
    id?: string;
    name: string;
    score: number;
    totalQuestions: number;
    topic: string;
    createdAt?: Date;
}

const SCORES_COLLECTION = 'scores';

// A helper function to identify Firestore permission errors
function isFirestorePermissionError(error: any): boolean {
    // The admin SDK uses '7' as the code for permission denied.
    return error.code === 7 || (error.message && (error.message.includes('PERMISSION_DENIED') || error.message.includes('Cloud Firestore API has not been used')));
}

export async function addScore(score: Omit<Score, 'id' | 'createdAt'>): Promise<Score> {
    try {
        console.log("scores.ts line 25")
        const docRef = await adminDb.collection(SCORES_COLLECTION).add({
            ...score,
            createdAt: FieldValue.serverTimestamp(),
        });
        console.log('Score added to Firestore with ID: ', docRef.id);

        return {
            id: docRef.id,
            ...score,
        };
    } catch (error: any) {
        console.error('Error adding score to Firestore: ', error);
        if (isFirestorePermissionError(error)) {
            // This is a user-facing error that we can't solve with code.
            // The user must enable the Firestore API in the Google Cloud console.
            throw new Error('Firestore is not enabled for this project. Please enable the Cloud Firestore API in the Google Cloud console and try again.');
        }
        throw new Error('Could not save score due to a database error.');
    }
}

export async function getScores(): Promise<Score[]> {
    try {
        const scoresCollection = adminDb.collection(SCORES_COLLECTION);
        const q = scoresCollection.orderBy('score', 'desc').limit(10);
        const querySnapshot = await q.get();
        
        return querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                score: data.score,
                totalQuestions: data.totalQuestions,
                topic: data.topic,
                createdAt: data.createdAt?.toDate(),
            };
        });
    } catch (error: any) {
        console.error('Error fetching scores from Firestore: ', error);
         if (isFirestorePermissionError(error)) {
            // This is a user-facing error that we can't solve with code.
            // The user must enable the Firestore API in the Google Cloud console.
             throw new Error('Firestore is not enabled for this project. Please enable the Cloud Firestore API in the Google Cloud console and refresh.');
        }
        throw new Error('Could not fetch scores due to a database error.');
    }
}
