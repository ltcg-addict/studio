"use client";

import { useState, useEffect } from 'react';
import { getScores, Score } from '@/services/scores';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Medal } from 'lucide-react';

export default function LeaderboardPage() {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchScores() {
      try {
        setLoading(true);
        const fetchedScores = await getScores();
        setScores(fetchedScores);
      } catch (err) {
        setError('Failed to load scores. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchScores();
  }, []);

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <header className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Medal className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary">
            Leaderboard
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            See who is at the top of their game.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Top Players</CardTitle>
            <CardDescription>
              The highest scores from our dedicated learners.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            )}
            {error && <p className="text-destructive text-center">{error}</p>}
            {!loading && !error && scores.length === 0 && (
              <p className="text-muted-foreground text-center">
                No scores yet. Be the first!
              </p>
            )}
            {!loading && !error && scores.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Rank</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scores.map((score, index) => (
                    <TableRow key={score.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>{score.name}</TableCell>
                       <TableCell className="capitalize">{score.topic}</TableCell>
                      <TableCell className="text-right">
                        {score.score} / {score.totalQuestions}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <div className="text-center">
            <Button asChild>
                <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to Practice</Link>
            </Button>
        </div>
      </div>
    </main>
  );
}
