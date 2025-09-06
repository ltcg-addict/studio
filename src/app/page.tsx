"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Languages, Loader2, Sparkles } from "lucide-react";

const formSchema = z.object({
  topic: z.string().min(2, {
    message: "Topic must be at least 2 characters.",
  }).max(50, {
    message: "Topic must be less than 50 characters.",
  }),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
});

export default function Home() {
  const [questionData, setQuestionData] = useState<GenerateMandarinQuestionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "greetings",
      difficulty: "beginner",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setQuestionData(null);
    setShowDetails(false);
    try {
      const result = await generateMandarinQuestion({...values, history});
      setQuestionData(result);
      setHistory(prev => [...prev, result.question]);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate a question. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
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
              Choose a topic and difficulty to start practicing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., food, travel, hobbies" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Difficulty Level</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-6"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="beginner" id="r1" />
                            </FormControl>
                            <FormLabel htmlFor="r1" className="font-normal">Beginner</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="intermediate" id="r2" />
                            </FormControl>
                            <FormLabel htmlFor="r2" className="font-normal">Intermediate</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="advanced" id="r3" />
                            </FormControl>
                            <FormLabel htmlFor="r3" className="font-normal">Advanced</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate New Question
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {isLoading && (
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-3/5" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Separator />
              <div className="flex justify-center">
                 <Skeleton className="h-10 w-32" />
              </div>
            </CardContent>
          </Card>
        )}
        
        {questionData && !isLoading && (
          <Card className="animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle>Your Question</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-center font-headline text-3xl font-bold">
                {questionData.question}
              </p>
              
              <Separator className="my-6" />

              {showDetails && (
                <div className="space-y-4 animate-in fade-in-50 duration-500">
                  <div>
                    <h3 className="font-semibold text-primary">Pinyin</h3>
                    <p className="text-muted-foreground">{questionData.pinyin}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">Translation</h3>
                    <p className="text-muted-foreground">{questionData.translation}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">Suggested Answer</h3>
                    <p className="text-muted-foreground">{questionData.answer}</p>
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-center">
                <Button variant="outline" onClick={() => setShowDetails(!showDetails)}>
                  {showDetails ? "Hide Details" : "Reveal Details"}
                </Button>
              </div>

            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
