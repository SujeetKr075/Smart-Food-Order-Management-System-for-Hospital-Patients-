import { Activity, Github, Twitter, Linkedin, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="container mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            <span className="grid place-items-center h-8 w-8 rounded-xl bg-[image:var(--gradient-hero)] text-primary-foreground">
              <Activity className="h-4 w-4" />
            </span>
            MediMeal
          </div>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs">
            AI-powered hospital nutrition and food workflow platform.
          </p>
          <div className="mt-4 flex gap-3 text-muted-foreground">
            <a href="#" aria-label="Twitter"><Twitter className="h-4 w-4 hover:text-foreground" /></a>
            <a href="https://github.com/sahutushar/MediMeal" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github className="h-4 w-4 hover:text-foreground" /></a>
            <a href="#" aria-label="LinkedIn"><Linkedin className="h-4 w-4 hover:text-foreground" /></a>
            <a href="#" aria-label="Email"><Mail className="h-4 w-4 hover:text-foreground" /></a>
          </div>
        </div>
        {[
          { title: "Product", items: ["Features", "Pricing", "Integrations", "Changelog"] },
          { title: "Company", items: ["About", "Customers", "Careers", "Contact"] },
          { title: "Resources", items: ["Docs", "Security", "Status", "Blog"] },
        ].map((col) => (
          <div key={col.title}>
            <div className="text-sm font-semibold mb-3">{col.title}</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {col.items.map((i) => (
                <li key={i}><a href="#" className="hover:text-foreground">{i}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} MediMeal Health Systems. All rights reserved.
      </div>
    </footer>
  );
}