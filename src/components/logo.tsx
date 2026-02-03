import { cn } from "@/lib/utils";

const CobraLogo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2 text-2xl font-bold text-primary", className)}>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
    >
      <path d="M10.32,18.43a3.56,3.56,0,0,1-2.43.89,4,4,0,0,1-3.6-2.26L2.9,13.59a2.38,2.38,0,0,1,0-2.18l1.39-2.47a4,4,0,0,1,3.6-2.26,3.56,3.56,0,0,1,2.43.89" />
      <path d="M13.68,18.43a3.56,3.56,0,0,0,2.43.89,4,4,0,0,0,3.6-2.26l1.39-2.47a2.38,2.38,0,0,0,0-2.18l-1.39-2.47a4,4,0,0,0-3.6-2.26,3.56,3.56,0,0,0-2.43.89" />
      <path d="M12 2v2" />
      <path d="M12 11c0 2.5 2 4.5 5 4.5" />
      <path d="M12 11c0 2.5-2 4.5-5 4.5" />
    </svg>
    <span className="font-headline">Cobra Audio</span>
  </div>
);

export default CobraLogo;
