
import { RequestForm } from "@/components/request-form";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-10 md:p-16 bg-background selection:bg-primary/20 selection:text-primary">
      <div className="w-full max-w-3xl space-y-8">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-headline font-bold text-primary mb-4 tracking-tight">
            NiazFinder
          </h1>
          <p className="text-lg sm:text-xl text-foreground/80 font-body font-light">
            نیازتو پیدا کن، یا درخواستشو ثبت کن!
          </p>
        </header>
        
        <RequestForm />

        <footer className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} NiazFinder. تمامی حقوق محفوظ است.
          </p>
        </footer>
      </div>
    </main>
  );
}
