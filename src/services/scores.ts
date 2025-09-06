'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';

export interface Score {
    id?: string;
    name: string;
    score: number;
    totalQuestions: number;
    topic: string;
    createdAt?: Date;
}

const SCORES_COLLECTION = 'scores';

export async function addScore(score: Omit<Score, 'id' | 'createdAt'>): Promise<Score> {
    try {
        const docRef = await addDoc(collection(db, SCORES_COLLECTION), {
            ...score,
            createdAt: serverTimestamp(),
        });
        return {
            id: docRef.id,
            ...score,
        };
    } catch (error) {
        console.error('Error adding score to Firestore: ', error);
        throw new Error('Could not save score.');
    }
}

export async function getScores(): Promise<Score[]> {
    try {
        const scoresCollection = collection(db, SCORES_COLLECTION);
        const q = query(scoresCollection, orderBy('score', 'desc'), limit(10));
        const querySnapshot = await getDocs(q);
        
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
    } catch (error) {
        console.error('Error fetching scores from Firestore: ', error);
        throw new Error('Could not fetch scores.');
    }
}
