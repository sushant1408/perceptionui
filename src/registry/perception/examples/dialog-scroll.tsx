"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/perception/ui/dialog";

const button =
  "inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11";

const sections = [
  ["Your account", "You’re responsible for what happens under your account. Keep your sign-in details to yourself, and tell us straight away if you think someone else has used them."],
  ["Your content", "What you make stays yours. You give us only the rights we need to store it, show it to the people you share it with, and back it up."],
  ["Sharing", "When you share a project, the people you invite can see everything in it. Removing someone stops their access from that moment; it doesn’t erase what they already downloaded."],
  ["Acceptable use", "Don’t use the service to break the law, to harm others, or to get around limits we put in place to keep it running for everyone."],
  ["Payments", "Paid plans renew until you cancel. You can cancel any time, and you keep access until the end of the period you’ve paid for."],
  ["Changes to these terms", "If we change these terms in a way that matters, we’ll tell you at least 30 days before the change takes effect."],
  ["Ending the agreement", "You can close your account whenever you like. We can suspend accounts that break these terms, and we’ll tell you why."],
  ["Liability", "We work hard to keep the service available and your data safe, but we can’t promise it will never fail. Our liability is limited to what you paid us in the last 12 months."],
  ["Contact", "Questions about these terms go to the support address in your account settings. A person reads every message."],
] as const;

export default function DialogScroll() {
  return (
    <Dialog>
      <DialogTrigger className={`${button} text-foreground shadow-[0_0_0_1px_var(--border)] hover:bg-accent`}>
        Read the terms
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Last updated 11 December 2026. The dialog scrolls; the page behind it doesn’t.</DialogDescription>
        </DialogHeader>
        <div className="mt-5 flex flex-col gap-5 text-sm leading-relaxed">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h3 className="font-medium">{title}</h3>
              <p className="mt-1 text-pretty text-muted-foreground">{body}</p>
            </section>
          ))}
        </div>
        <DialogFooter>
          <DialogClose className={`${button} text-foreground hover:bg-accent`}>Decline</DialogClose>
          <DialogClose className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
