import { Link } from "@tanstack/react-router";
import { LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function HelpDesk() {
  return <TooltipProvider><Tooltip><TooltipTrigger asChild>
    <Button asChild variant="outline" className="h-10 gap-2 rounded-xl px-3 text-muted-foreground hover:text-foreground">
      <Link to="/help" aria-label="Help and support"><LifeBuoy className="size-[18px] text-cobalt" /><span className="hidden text-sm sm:inline">Help</span></Link>
    </Button>
  </TooltipTrigger><TooltipContent>Help and support</TooltipContent></Tooltip></TooltipProvider>;
}