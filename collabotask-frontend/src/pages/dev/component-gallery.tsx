import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { setDensityOverride } from "@/lib/density";
import { overlaySurface } from "@/lib/styles";
import { FormMessage } from "@/components/forms/form-message";
import { BoardMark } from "@/components/common/board-mark";
import { IconButton } from "@/components/common/icon-button";
import { Logo } from "@/components/common/logo";
import { TabularNumber } from "@/components/common/tabular-number";
import {
  GearIcon,
  KanbanIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
} from "@/components/common/icons";
import { IDENTITY_HUES, type HueName } from "@/lib/identity-hues";
import tokens from "@/styles/tokens.css?raw";
import { PasswordChecklist } from "@/features/auth/components/password-checklist";
import { checkPasswordRules } from "@/features/auth/password-rules";

type Density = "fine" | "coarse" | null;

// A section: the part's name, then its variants side by side.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-b py-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap items-start gap-x-8 gap-y-6">
        {children}
      </div>
    </section>
  );
}

// One variant with its small caption.
function Cell({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className="text-muted-foreground text-xs">{caption}</span>
    </div>
  );
}

// Exactly the colours the code can use: each `--color-<name>: var(--<name>)` line in @theme inline gives one name.
const COLOUR_NAMES = Array.from(
  tokens.matchAll(/^\s*--color-[\w-]+\s*:\s*var\((--[\w-]+)\)/gm),
  (m) => m[1],
);

const STATES = [
  ["rest", undefined],
  ["hover", "hover"],
  ["pressed", "active"],
  ["focus", "focus"],
] as const;

function Buttons() {
  return (
    <Section title="Button">
      {(["default", "outline", "ghost", "destructive"] as const).map(
        (variant) => (
          <div key={variant} className="flex flex-col gap-3">
            <span className="text-sm font-medium">{variant}</span>
            <div className="flex flex-wrap gap-6">
              {STATES.map(([name, force]) => (
                <Cell key={name} caption={name}>
                  <Button variant={variant} data-force={force}>
                    <PlusIcon />
                    Button
                  </Button>
                </Cell>
              ))}
            </div>
          </div>
        ),
      )}
      <Cell caption="Primary, Busy">
        <Button busy>Saving…</Button>
      </Cell>
      <Cell caption="Outline, Busy">
        <Button variant="outline" busy>
          Saving…
        </Button>
      </Cell>
      <Cell caption="Destructive, Busy">
        <Button variant="destructive" busy>
          Deleting…
        </Button>
      </Cell>
      <Cell caption="Not satisfied">
        <Button notSatisfied>Delete workspace</Button>
      </Cell>
      <Cell caption="Destructive, Not satisfied">
        <Button variant="destructive" notSatisfied>
          Delete workspace
        </Button>
      </Cell>
      <Cell caption="asChild, an anchor">
        <Button asChild>
          <a href="/dev/components">A link</a>
        </Button>
      </Cell>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">IconButton</span>
        <div className="flex flex-wrap gap-6">
          {STATES.map(([name, force]) => (
            <Cell key={name} caption={name}>
              <IconButton aria-label={name} data-force={force}>
                <GearIcon />
              </IconButton>
            </Cell>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Fields() {
  const long = "First line\nSecond line\nThird line";
  return (
    <Section title="Input and Textarea">
      <div className="flex w-72 flex-col gap-4">
        <Cell caption="Input, empty">
          <Input placeholder="Placeholder" />
        </Cell>
        <Cell caption="Input, filled">
          <Input defaultValue="Filled" />
        </Cell>
        <Cell caption="Input, aria-invalid">
          <Input defaultValue="Wrong" aria-invalid />
        </Cell>
        <Cell caption="Input, focus">
          <Input defaultValue="Focused" data-force="focus" />
        </Cell>
      </div>
      <div className="flex w-72 flex-col gap-4">
        <Cell caption="Textarea, empty">
          <Textarea placeholder="Placeholder" />
        </Cell>
        <Cell caption="Textarea, filled">
          <Textarea defaultValue="Filled" />
        </Cell>
        <Cell caption="Textarea, aria-invalid">
          <Textarea defaultValue="Wrong" aria-invalid />
        </Cell>
        <Cell caption="Textarea, focus">
          <Textarea defaultValue="Focused" data-force="focus" />
        </Cell>
        <Cell caption="Textarea, three lines">
          <Textarea defaultValue={long} />
        </Cell>
      </div>
      <div className="flex w-72 flex-col gap-2">
        <Label htmlFor="gallery-label">Board name</Label>
        <Input id="gallery-label" placeholder="Launch plan" />
        <span className="text-muted-foreground text-xs">Label</span>
      </div>
    </Section>
  );
}

// Login straight after a 401, as the Penpot board "Form message — states" draws it (ADR-032 §9).
function FormParts() {
  return (
    <Section title="Field error and Form message">
      <div className="w-[400px]">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="gallery-email">Email</FieldLabel>
            <Input
              id="gallery-email"
              defaultValue="ada@example"
              aria-invalid
              aria-describedby="gallery-email-error"
            />
            <FieldError id="gallery-email-error">
              Enter a valid email address.
            </FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="gallery-password">Password</FieldLabel>
            <Input
              id="gallery-password"
              type="password"
              defaultValue="secret"
            />
          </Field>
          <FormMessage>Wrong email or password.</FormMessage>
          <Button>Sign in</Button>
        </FieldGroup>
      </div>
    </Section>
  );
}

// The Penpot board "Password rule — states" (ADR-032 §9): the field while typing "abcde1!", and after a failed press.
function PasswordChecklists() {
  const typed = checkPasswordRules("abcde1!");
  return (
    <Section title="Password rule">
      <div className="flex gap-8">
        {[false, true].map((missed) => (
          <div key={String(missed)} className="flex w-[400px] flex-col gap-2">
            <Label htmlFor={`gallery-rule-${missed}`}>Password</Label>
            <Input
              id={`gallery-rule-${missed}`}
              type="password"
              defaultValue="abcde1!"
              aria-invalid={missed}
              aria-describedby={`gallery-rules-${missed}`}
            />
            <PasswordChecklist
              id={`gallery-rules-${missed}`}
              rules={typed}
              missed={missed}
            />
            <span className="text-muted-foreground text-xs">
              {missed ? "After pressing (Missed)" : "While typing (Unmet, Met)"}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Skeletons() {
  return (
    <Section title="Skeleton">
      <Skeleton className="w-64" />
    </Section>
  );
}

function Toasts() {
  return (
    <Section title="Toasts">
      <Button variant="outline" onClick={() => toast("Card moved to Done")}>
        Raise one
      </Button>
      <Button
        variant="outline"
        onClick={() => [1, 2, 3, 4].forEach((n) => toast(`Toast number ${n}`))}
      >
        Raise four
      </Button>
      <Button variant="outline" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
    </Section>
  );
}

function Avatars() {
  return (
    <Section title="Avatar">
      {(Object.keys(IDENTITY_HUES) as HueName[]).map((name) => (
        <Cell key={name} caption={name}>
          <Avatar hue={IDENTITY_HUES[name]}>
            <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Cell>
      ))}
      <Cell caption="neutral, initials">
        <Avatar neutral>
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
      </Cell>
      <Cell caption="neutral, Unknown">
        <Avatar neutral>
          <AvatarFallback>
            <UserIcon />
          </AvatarFallback>
        </Avatar>
      </Cell>
    </Section>
  );
}

function Menus() {
  return (
    // The space under the trigger is the open menu's, so it doesn't cover the next section.
    <Section title="Menus">
      <div className="h-36 w-64">
        <DropdownMenu open modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Open menu</Button>
          </DropdownMenuTrigger>
          {/* Radix focuses the content when it opens. DropdownMenu's types hide onOpenAutoFocus, but Menu takes it and skips its own focus when it is prevented. */}
          <DropdownMenuContent
            align="start"
            side="bottom"
            avoidCollisions={false}
            {...{ onOpenAutoFocus: (e: Event) => e.preventDefault() }}
          >
            <DropdownMenuItem>
              <GearIcon />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive">
              <TrashIcon />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Section>
  );
}

function BusyAlert() {
  const [busy, setBusy] = useState(false);
  return (
    <AlertDialog onOpenChange={(open) => open || setBusy(false)}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">AlertDialog</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “Launch plan”?</AlertDialogTitle>
          <AlertDialogDescription>
            This can’t be undone. Press Delete to see Busy.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            busy={busy}
            onClick={(e) => {
              e.preventDefault();
              setBusy(true);
            }}
          >
            {busy ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SheetDemo({ side }: { side: "bottom" | "full" | "left" }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Sheet, {side}</Button>
      </SheetTrigger>
      <SheetContent side={side} showCloseButton>
        <SheetHeader>
          <SheetTitle>Sheet, {side}</SheetTitle>
          <SheetDescription className="sr-only">A sheet.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <p className="py-2 text-sm">Some content in the body.</p>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

function Overlays() {
  return (
    <Section title="Popover, Dialog, AlertDialog and Sheet">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Popover</Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <p className="px-3 py-2 text-sm">Who’s here</p>
        </PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename the board</DialogTitle>
            <DialogDescription>A form would go here.</DialogDescription>
          </DialogHeader>
          <Input defaultValue="Launch plan" />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <BusyAlert />
      <SheetDemo side="bottom" />
      <SheetDemo side="full" />
      <SheetDemo side="left" />
    </Section>
  );
}

const ITEMS = Array.from({ length: 30 }, (_, i) => `Board ${i + 1}`);

function Pickers() {
  // cmdk scrolls its first row into view when it mounts, and that moves the whole page; put it back.
  useLayoutEffect(() => {
    const y = window.scrollY;
    queueMicrotask(() => window.scrollTo(0, y));
  }, []);
  const today = new Date();
  const d = today.getDate();
  // Another day of this month, so today and the selected day both show.
  const [day, setDay] = useState<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), d <= 14 ? d + 10 : d - 10),
  );
  return (
    <>
      <Section title="Command">
        <div className={`w-[226px] rounded-lg p-1 ${overlaySurface}`}>
          <Command>
            <CommandInput placeholder="Search people" />
            <CommandList className="max-h-[var(--list-max-height)]">
              <CommandEmpty>No one found.</CommandEmpty>
              <CommandItem current>Ana (assigned)</CommandItem>
              <CommandItem>Budi</CommandItem>
              <CommandItem>Citra</CommandItem>
            </CommandList>
          </Command>
        </div>
      </Section>
      <Section title="Calendar">
        <Calendar mode="single" selected={day} onSelect={setDay} />
      </Section>
      <Section title="Select">
        <div className="w-64">
          <Select defaultValue="Board 5">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ITEMS.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Section>
    </>
  );
}

function RadioSection() {
  return (
    <Section title="RadioGroup">
      <RadioGroup defaultValue="b" className="w-48">
        {["a", "b", "c"].map((v) => (
          <div key={v} className="flex items-center gap-2">
            <RadioGroupItem value={v} id={`radio-${v}`} />
            <Label htmlFor={`radio-${v}`}>Choice {v.toUpperCase()}</Label>
          </div>
        ))}
      </RadioGroup>
    </Section>
  );
}

function TabsSection() {
  return (
    <Section title="Tabs">
      <Tabs defaultValue="one" className="w-80">
        <TabsList>
          <TabsTrigger value="one">Active</TabsTrigger>
          <TabsTrigger value="two">Archived</TabsTrigger>
          <TabsTrigger value="three">Members</TabsTrigger>
        </TabsList>
        <TabsContent value="one" className="py-3 text-sm">
          First tab
        </TabsContent>
        <TabsContent value="two" className="py-3 text-sm">
          Second tab
        </TabsContent>
        <TabsContent value="three" className="py-3 text-sm">
          Third tab
        </TabsContent>
      </Tabs>
    </Section>
  );
}

function SidebarDemo() {
  return (
    <Section title="Sidebar">
      {/* transform makes the frame the containing block of the column's `fixed`; overflow-hidden keeps it inside. */}
      <div className="h-80 w-full max-w-3xl [transform:translateZ(0)] overflow-hidden rounded-lg border">
        <SidebarProvider className="h-full min-h-0!">
          <Sidebar className="h-full!">
            <SidebarHeader>
              <SidebarTrigger />
              <Logo size={28} />
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Your boards</SidebarGroupLabel>
                <SidebarMenu className="mt-1">
                  {["Launch plan", "Roadmap", "Retro"].map((name, i) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton isActive={i === 0}>
                        <KanbanIcon />
                        <span>{name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset>
            <div className="flex items-center gap-2 p-2">
              <SidebarTrigger />
              <span className="text-sm">Content</span>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </Section>
  );
}

function Brand() {
  return (
    <>
      <Section title="BoardMark">
        {(Object.keys(IDENTITY_HUES) as HueName[]).map((name) => (
          <Cell key={name} caption={name}>
            <div className="flex items-center gap-2">
              <BoardMark hue={IDENTITY_HUES[name]} size={16} />
              <BoardMark hue={IDENTITY_HUES[name]} size={20} />
            </div>
          </Cell>
        ))}
      </Section>
      <Section title="Logo">
        {([32, 28, 20] as const).map((size) => (
          <Cell key={size} caption={String(size)}>
            <Logo size={size} />
          </Cell>
        ))}
      </Section>
      <Section title="TabularNumber">
        <div className="flex flex-col text-xs">
          <span data-tn="11" className="inline-block w-fit">
            <TabularNumber value={11} />
          </span>
          <span data-tn="88" className="inline-block w-fit">
            <TabularNumber value={88} />
          </span>
        </div>
      </Section>
    </>
  );
}

function Swatches({ dark }: { dark: boolean }) {
  // Read again when the theme changes; the toggle's handler has already set the class by this render.
  const values = useMemo(() => {
    const style = getComputedStyle(document.documentElement);
    return COLOUR_NAMES.map((n) => style.getPropertyValue(n).trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dark is the cue to read the new theme's values
  }, [dark]);
  return (
    <Section title={`Colours (${COLOUR_NAMES.length})`}>
      <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {COLOUR_NAMES.map((name, i) => (
          <div key={name} className="flex flex-col gap-1 text-xs">
            <div
              className="h-10 rounded-md border"
              style={{ background: `var(${name})` }}
            />
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground">{values[i]}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Component() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const [density, setDensity] = useState<Density>(null);

  // Leaving must not leave the app dark or forced Coarse.
  useEffect(
    () => () => {
      document.documentElement.classList.remove("dark");
      setDensityOverride(null);
    },
    [],
  );

  const theme = (next: boolean) => {
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
  };
  const pick = (next: Density) => {
    setDensityOverride(next);
    setDensity(next);
  };
  const on = (active: boolean) => (active ? "default" : "outline");

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24">
      <div className="bg-background sticky top-0 z-40 flex flex-wrap items-center gap-6 border-b py-3">
        <h1 className="text-base font-semibold">Gallery</h1>
        <div className="flex gap-2">
          <Button
            variant={on(!dark)}
            aria-pressed={!dark}
            onClick={() => theme(false)}
          >
            Light
          </Button>
          <Button
            variant={on(dark)}
            aria-pressed={dark}
            onClick={() => theme(true)}
          >
            Dark
          </Button>
        </div>
        <div className="flex gap-2">
          {(
            [
              ["Fine", "fine"],
              ["Coarse", "coarse"],
              ["Pointer", null],
            ] as const
          ).map(([label, value]) => (
            <Button
              key={label}
              variant={on(density === value)}
              aria-pressed={density === value}
              onClick={() => pick(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <Fields />
      <FormParts />
      <PasswordChecklists />
      <Buttons />
      <Avatars />
      <Skeletons />
      <Toasts />
      <TabsSection />
      <SidebarDemo />
      <Menus />
      <Overlays />
      <Pickers />
      <RadioSection />
      <Brand />
      <Swatches dark={dark} />
    </div>
  );
}
