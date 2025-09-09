"use client";

import { useState, useMemo, useRef } from "react";
import { useForm, useForm as useFormHook } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  generateMandarinQuestion,
  type GenerateMandarinQuestionOutput,
} from "@/ai/flows/generate-mandarin-question";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Languages, Loader2, Sparkles, CheckCircle, XCircle, Trophy, RotateCcw, Medal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { addScore } from "@/services/scores";
import Link from "next/link";
import { useRouter } from "next/navigation";


const formSchema = z.object({
  topic: z.string().min(2, {
    message: "Topic must be at least 2 characters.",
  }).max(50, {
    message: "Topic must be less than 50 characters.",
  }),
  numberOfQuestions: z.coerce.number().min(1, {
    message: "You must practice at least 1 question.",
  }).max(100, {
    message: "You can practice a maximum of 100 questions at a time.",
  }),
});

const scoreFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }).max(50, {
    message: "Name must be less than 50 characters.",
  }),
});


type AnswerHistory = {
  question: string;
  correct: boolean;
  timeToAnswer: number;
};

export default function Home() {
  const [sessionState, setSessionState] = useState<{
    active: boolean;
    totalQuestions: number;
    currentQuestion: number;
    score: number;
  }>({ active: false, totalQuestions: 0, currentQuestion: 1, score: 0 });

  const [questionData, setQuestionData] = useState<GenerateMandarinQuestionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [questionHistory, setQuestionHistory] = useState<string[]>([]);
  const [answerHistory, setAnswerHistory] = useState<AnswerHistory[]>([]);
  const { toast } = useToast();
  const questionStartTime = useRef<number | null>(null);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      numberOfQuestions: 10,
    },
  });

  const scoreForm = useFormHook<z.infer<typeof scoreFormSchema>>({
    resolver: zodResolver(scoreFormSchema),
    defaultValues: {
      name: "",
    },
  });

  const shuffledAnswers = useMemo(() => {
    if (!questionData) return [];
    return [...questionData.possibleAnswers].sort(() => Math.random() - 0.5);
  }, [questionData]);

  async function startSession(values: z.infer<typeof formSchema>) {
    setSessionState({
      active: true,
      totalQuestions: values.numberOfQuestions,
      currentQuestion: 1,
      score: 0,
    });
    setQuestionHistory([]);
    setAnswerHistory([]);
    await generateQuestion(values.topic, []);
  }

  async function generateQuestion(topic: string, currentAnswerHistory: AnswerHistory[]) {
    setIsLoading(true);
    setQuestionData(null);
    setSelectedAnswer(null);
    setShowDetails(false);

    try {
      questionStartTime.current = Date.now();
      const result = await generateMandarinQuestion({ topic, history: questionHistory, answerHistory: currentAnswerHistory });
      setQuestionData(result);
      setQuestionHistory(prev => [...prev, result.question]);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate a question. Please try again.",
      });
      // End session on error
      setSessionState({ active: false, totalQuestions: 0, currentQuestion: 1, score: 0 });
    } finally {
      setIsLoading(false);
    }
  }

  const handleAnswerClick = (answer: string) => {
    if (selectedAnswer) return;
    const timeToAnswer = (Date.now() - (questionStartTime.current ?? Date.now())) / 1000;
    setSelectedAnswer(answer);
    setShowDetails(true);
    const isCorrect = answer === questionData?.correctAnswer;
    if (isCorrect) {
      setSessionState(prev => ({ ...prev, score: prev.score + 1 }));
    }
    const newAnswerHistory: AnswerHistory[] = [...answerHistory, { question: questionData!.question, correct: isCorrect, timeToAnswer }];
    setAnswerHistory(newAnswerHistory);
  };
  
  const handleNextQuestion = () => {
    if(sessionState.currentQuestion < sessionState.totalQuestions) {
      setSessionState(prev => ({...prev, currentQuestion: prev.currentQuestion + 1}));
      generateQuestion(form.getValues("topic"), answerHistory);
    } else {
      // End of session
      setSessionState(prev => ({...prev, active: false}));
    }
  }

  const resetSession = () => {
    setSessionState({ active: false, totalQuestions: 0, currentQuestion: 1, score: 0 });
    setQuestionData(null);
  }
  
  async function handleSaveScore(values: z.infer<typeof scoreFormSchema>) {
    setIsSavingScore(true);
    try {
      await addScore({
        name: values.name,
        score: sessionState.score,
        totalQuestions: sessionState.totalQuestions,
        topic: form.getValues("topic"),
      });
      toast({
        title: "Score Saved!",
        description: "Your score has been added to the leaderboard.",
      });
      router.push('/leaderboard');
    } catch (error: any) {
      console.error("Failed to save score:", error);
      toast({
        variant: "destructive",
        title: "Error Saving Score",
        description: error.message || "Could not save your score. Please try again.",
      });
    } finally {
      setIsSavingScore(false);
    }
  }

  const getButtonVariant = (answer: string) => {
    if (!selectedAnswer) return "outline";
    if (answer === questionData?.correctAnswer) return "correct";
    if (answer === selectedAnswer) return "destructive";
    return "outline";
  }

  const getDifficultyBadgeVariant = (difficulty: number) => {
    if (difficulty < 333) return 'default';
    if (difficulty < 666) return 'secondary';
    return 'destructive';
  }

  if (sessionState.active) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-2xl space-y-8">
          <header className="flex flex-col items-center text-center">
             <h1 className="font-headline text-3xl font-bold tracking-tight text-primary">
              Practice Session
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Topic: <span className="font-semibold text-primary">{form.getValues("topic")}</span>
            </p>
          </header>

          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Question {sessionState.currentQuestion} of {sessionState.totalQuestions}</span>
                {questionData && <Badge variant={getDifficultyBadgeVariant(questionData.difficulty)}>{questionData.difficulty}</Badge>}
              </CardTitle>
              <Progress value={(sessionState.currentQuestion / sessionState.totalQuestions) * 100} className="w-full" />
            </CardHeader>

            {isLoading && (
              <CardContent className="space-y-4">
                <Skeleton className="h-8 w-4/5 mx-auto" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </CardContent>
            )}

            {questionData && !isLoading && (
              <CardContent>
                <p className="mb-6 text-center font-headline text-3xl font-bold">
                  {questionData.question}
                </p>
                
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {shuffledAnswers.map((answer, index) => (
                    <Button
                      key={index}
                      variant={getButtonVariant(answer)}
                      onClick={() => handleAnswerClick(answer)}
                      disabled={!!selectedAnswer}
                      className="h-auto min-h-12 whitespace-normal justify-start text-left"
                    >
                      {selectedAnswer && (
                        answer === questionData.correctAnswer ? <CheckCircle className="mr-2 text-green-500" /> :
                        answer === selectedAnswer ? <XCircle className="mr-2 text-red-500" /> : <div className="w-6 mr-2"></div>
                      )}
                      {answer}
                    </Button>
                  ))}
                </div>
                
                {showDetails && (
                  <div className="animate-in fade-in-50 duration-500">
                    <Separator className="my-6" />
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-primary">Pinyin</h3>
                        <p className="text-muted-foreground">{questionData.pinyin}</p>
                      </div>
                      <div>
                        <h3 className="font-semibold text-primary">Translation</h3>
                        <p className="text-muted-foreground">{questionData.translation}</p>
                      </div>
                      {selectedAnswer !== questionData.correctAnswer && (
                        <div>
                          <h3 className="font-semibold text-primary">Correct Answer</h3>
                          <p className="text-muted-foreground">{questionData.correctAnswer}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            )}
            {selectedAnswer && !isLoading && (
              <CardFooter>
                 <Button onClick={handleNextQuestion} className="w-full">
                    {sessionState.currentQuestion < sessionState.totalQuestions ? 'Next Question' : 'Finish Session'}
                  </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </main>
    );
  }

  if (!sessionState.active && sessionState.totalQuestions > 0) {
    // Session finished screen
    return (
       <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
        <Card className="w-full max-w-md">
           <CardHeader className="text-center">
              <Trophy className="mx-auto h-16 w-16 text-yellow-400" />
              <CardTitle className="text-3xl">Session Complete!</CardTitle>
              <CardDescription className="text-xl">
                 You scored <span className="font-bold text-primary">{sessionState.score}</span> out of <span className="font-bold text-primary">{sessionState.totalQuestions}</span>.
              </CardDescription>
           </CardHeader>
           <CardContent className="space-y-6">
              <div className="w-full">
                  <Progress value={(sessionState.score / sessionState.totalQuestions) * 100} className="h-3" />
              </div>
              <Form {...scoreForm}>
                <form onSubmit={scoreForm.handleSubmit(handleSaveScore)} className="flex items-end gap-2">
                   <FormField
                      control={scoreForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="flex-grow">
                          <FormLabel>Enter your name to save your score</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={isSavingScore}>
                      {isSavingScore ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Save Score
                    </Button>
                </form>
              </Form>
           </CardContent>
           <CardFooter className="flex-col gap-4">
              <Button onClick={resetSession} size="lg" className="w-full">
                <RotateCcw className="mr-2 h-5 w-5" />
                Start a New Session
              </Button>
              <Button variant="link" asChild>
                <Link href="/leaderboard">View Leaderboard</Link>
              </Button>
           </CardFooter>
        </Card>
      </main>
    )
  }


  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <header className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Languages className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary">
            Ni Hao Practice
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your AI-powered Mandarin practice partner.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Create Your Challenge</CardTitle>
            <CardDescription>
              Choose a topic and the number of questions to start.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(startSession)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <FormControl>
                        <Input placeholder="Pick a topic or try greetings, food, travel, hobbies, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="numberOfQuestions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Questions</FormLabel>
                       <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <div className="flex flex-col gap-4">
                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Start Practice Session
                  </Button>
                   <Button variant="secondary" asChild className="w-full">
                      <Link href="/leaderboard"><Medal className="mr-2 h-4 w-4" />View Leaderboard</Link>
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
