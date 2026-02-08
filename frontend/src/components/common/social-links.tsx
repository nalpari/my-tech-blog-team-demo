import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function SocialLinks() {
  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardHeader className="pb-2">
        <h3 className="font-semibold text-slate-100">Connect</h3>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          variant="outline"
          className="w-full justify-start border-slate-700 text-slate-300 hover:border-slate-600 hover:text-slate-100"
        >
          GitHub
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start border-slate-700 text-slate-300 hover:border-slate-600 hover:text-slate-100"
        >
          Twitter
        </Button>
        <Button
          variant="outline"
          className="w-full justify-start border-slate-700 text-slate-300 hover:border-slate-600 hover:text-slate-100"
        >
          Discord
        </Button>
      </CardContent>
    </Card>
  );
}
