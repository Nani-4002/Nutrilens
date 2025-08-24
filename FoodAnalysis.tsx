'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { analyzeFoodImage, AnalyzeFoodImageOutput } from '@/ai/flows/analyze-food-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Upload, Loader2, Sparkles, Soup, Camera, ImageUp, CheckCircle, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import { calculateDailyCalories } from '@/lib/utils';


const formSchema = z.object({
  image: z.custom<FileList>().refine((files) => files?.length > 0, 'An image is required.').optional(),
});

type UploadMethod = 'file' | 'camera';

export function FoodAnalysis() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeFoodImageOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('file');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { user, consumedCalories, addConsumedCalories } = useAuth();
  const dailyCalorieGoal = user ? calculateDailyCalories(user) : 0;
  const remainingCalories = dailyCalorieGoal - consumedCalories;

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const stopCameraStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setHasCameraPermission(null);
    }
  };

   useEffect(() => {
    const getCameraPermission = async () => {
      try {
        setPreview(null); 
        form.reset({ image: undefined });

        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    if (uploadMethod === 'camera') {
      getCameraPermission();
    } else {
      stopCameraStream();
    }

    return () => {
      stopCameraStream();
    }
  }, [uploadMethod, toast, form]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const dataURLtoFile = (dataurl: string, filename: string) => {
    const arr = dataurl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
      throw new Error("Invalid data URL");
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUri = canvas.toDataURL('image/jpeg');
        setPreview(dataUri);
        
        const file = dataURLtoFile(dataUri, 'capture.jpg');
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        form.setValue('image', dataTransfer.files);

        stopCameraStream();
      }
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      if (!values.image || values.image.length === 0) {
        if (uploadMethod === 'camera' && preview) {
            // The image from camera is already in preview and set in form state via handleTakePhoto
        } else {
            toast({ variant: 'destructive', title: 'No image selected', description: 'Please select or capture an image.' });
            setIsLoading(false);
            return;
        }
      }

      const file = values.image[0];
      const foodImageDataUri = await toBase64(file);

      const result = await analyzeFoodImage({ foodImageDataUri });
      setAnalysisResult(result);
      if (result.length === 0) {
        toast({
            title: "Analysis complete",
            description: "We couldn't identify any food items in the image.",
        });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Something went wrong. Please try another image.',
      });
    } finally {
      setIsLoading(false);
    }
  }
  
  const handleEatMeal = (calories: number) => {
    addConsumedCalories(calories);
    setAnalysisResult(null);
    setPreview(null);
    form.reset({ image: undefined });
    if (calories > 0) {
      toast({
          title: "Meal Tracked!",
          description: `${calories} calories have been added to your daily total.`
      });
    }
  }


  return (
    <div className="space-y-8 animate-slideUp">
      <Card className="shadow-lg transition-all duration-300 hover:shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl font-headline flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-accent" />
            Analyze Your Meal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            Upload a photo of your food, and our AI will identify the items and estimate their calorie count.
          </p>
          
          <div className="flex gap-2">
            <Button variant={uploadMethod === 'file' ? 'default' : 'outline'} onClick={() => setUploadMethod('file')}>
              <ImageUp className="mr-2" /> Upload File
            </Button>
            <Button variant={uploadMethod === 'camera' ? 'default' : 'outline'} onClick={() => setUploadMethod('camera')}>
              <Camera className="mr-2" /> Use Camera
            </Button>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {uploadMethod === 'file' && (
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-4">
                          <Input
                            type="file"
                            accept="image/*"
                            className="w-full"
                            onChange={(e) => {
                              field.onChange(e.target.files);
                              handleImageChange(e);
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {uploadMethod === 'camera' && (
                <div className="space-y-4">
                  <div className="relative aspect-video w-full rounded-md border bg-muted">
                    {hasCameraPermission && <video ref={videoRef} className="h-full w-full rounded-md object-cover" autoPlay muted playsInline />}
                    <canvas ref={canvasRef} className="hidden" />
                    {hasCameraPermission === false && (
                      <div className="absolute inset-0 flex items-center justify-center p-4">
                        <Alert variant="destructive">
                          <AlertTitle>Camera Access Required</AlertTitle>
                          <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                        </Alert>
                      </div>
                    )}
                     {hasCameraPermission === null && !preview && (
                      <div className="absolute inset-0 flex items-center justify-center p-4">
                        <p>Camera is off.</p>
                      </div>
                    )}
                  </div>
                  <Button type="button" onClick={handleTakePhoto} disabled={!hasCameraPermission}>
                    <Camera className="mr-2" /> Take Photo
                  </Button>
                </div>
              )}

              {preview && (
                <div className="mt-4 flex flex-col items-center gap-4">
                  <p className="font-medium">Image Preview:</p>
                  <Image
                    src={preview}
                    alt="Image preview"
                    width={200}
                    height={200}
                    className="rounded-lg object-cover shadow-md"
                  />
                </div>
              )}

              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Analyze Image
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {isLoading && <LoadingSkeleton />}

      {!isLoading && analysisResult && (
        <ResultsDisplay 
          results={analysisResult} 
          remainingCalories={remainingCalories}
          onEatMeal={handleEatMeal}
        />
      )}
      
      {!isLoading && !analysisResult && (
        <EmptyState />
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <Card className="shadow-lg animate-pulse">
      <CardHeader>
        <Skeleton className="h-8 w-1/3" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-6 w-1/4" />
            </div>
            {[...Array(3)].map((_, i) => (
                <div key={i} className="flex justify-between items-center border-t pt-4">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-6 w-1/5" />
                </div>
            ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ResultsDisplay({ results, remainingCalories, onEatMeal }: { results: AnalyzeFoodImageOutput, remainingCalories: number, onEatMeal: (calories: number) => void }) {
    if (results.length === 0) {
        return (
            <Card className="shadow-lg text-center animate-fadeIn">
                <CardHeader>
                    <CardTitle>No Food Identified</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Our AI couldn&apos;t recognize any food items in your image. Try a clearer picture or a different angle.</p>
                </CardContent>
            </Card>
        )
    }

    const totalCalories = results.reduce((sum, item) => sum + item.calories, 0);
    const newRemaining = remainingCalories - totalCalories;
    const canEat = newRemaining >= 0;


    return (
        <Card className="shadow-lg animate-fadeIn">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Food Item</TableHead>
                            <TableHead className="text-right">Calories (kcal)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-right">{item.calories}</TableCell>
                            </TableRow>
                        ))}
                        <TableRow className="font-bold bg-muted/50">
                            <TableCell>Total</TableCell>
                            <TableCell className="text-right">{totalCalories}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>

                <Alert variant={canEat ? 'default' : 'destructive'}>
                  {canEat ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  <AlertTitle>{canEat ? "You're good to go!" : "Calorie Alert!"}</AlertTitle>
                  <AlertDescription>
                    {canEat
                      ? `Eating this meal will leave you with ${newRemaining.toLocaleString()} calories for the day.`
                      : `This meal is ${totalCalories.toLocaleString()} calories, which is over your remaining ${remainingCalories.toLocaleString()} calories for today. Eating this will exceed your daily limit.`}
                  </AlertDescription>
                </Alert>

                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => onEatMeal(0)}>Cancel</Button>
                    <Button onClick={() => onEatMeal(totalCalories)}>
                        <CheckCircle className="mr-2"/>
                        Confirm I&apos;m Eating This
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg animate-fadeIn">
        <div className="flex justify-center mb-4">
            <Soup className="h-16 w-16 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-muted-foreground">Ready to start?</h3>
        <p className="text-muted-foreground">Upload an image of your meal to begin the analysis.</p>
    </div>
  )
}

    