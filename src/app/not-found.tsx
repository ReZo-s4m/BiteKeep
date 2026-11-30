import Link from "next/link";
import { ArrowLeft, Refrigerator } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl ft-glass-card p-8 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E41D2D] text-white shadow-md">
          <Refrigerator className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <p className="caption-3 uppercase tracking-widest text-[#E41D2D]">
            404 · Shelf not found
          </p>
          <h1 className="heading-4 text-[#1B1B1B]">
            This pantry shelf is empty
          </h1>
          <p className="body-6 text-[#777777]">
            The page you requested does not exist or has been moved. Head back
            to your kitchen overview to track fresh ingredients.
          </p>
        </div>
        <div className="pt-2 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-5 py-2.5 button-sm text-white hover:bg-[#C81929] transition-colors duration-300 ft-ease focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </Link>
        </div>
      </div>
    </div>
  );
}
