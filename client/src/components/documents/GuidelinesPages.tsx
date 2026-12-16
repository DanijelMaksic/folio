import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';

interface Section {
   id: string;
   title: string;
   content: ReactNode;
}

interface GuidePage {
   id: string;
   title: string;
   sections: Section[];
}

export const GUIDELINES_PAGES: GuidePage[] = [
   {
      id: 'getting-started',
      title: 'Getting started',
      sections: [
         {
            id: 'signing-up',
            title: 'Signing up',
            content: (
               <p>
                  Once you sign up, a Transcribe tab appears above each page.
               </p>
            ),
         },
         {
            id: 'first-transcription',
            title: 'Your first transcription',
            content: (
               <p>
                  Type into the text field and save your work. Every saved
                  version is kept in the Revision history tab.
               </p>
            ),
         },
      ],
   },
   {
      id: 'basic-rules',
      title: 'Basic rules',
      sections: [
         {
            id: 'original-spelling',
            title: 'Use the original spelling',
            content: (
               <p>
                  Type what is written, even if the spelling is old or
                  inconsistent. Do not modernise or correct it.
               </p>
            ),
         },
         {
            id: 'illegible-words',
            title: 'Mark illegible words',
            content: (
               <p>
                  If you cannot read a word, mark it instead of guessing.
                  {/* CONFIRM: add the exact marker syntax */}
               </p>
            ),
         },
         {
            id: 'save-work',
            title: 'Save your work',
            content: (
               <p>Save often. Unsaved text is lost if you leave the page.</p>
            ),
         },
      ],
   },
   {
      id: 'conventions',
      title: 'Transcription conventions',
      sections: [
         {
            id: 'formatting',
            title: 'Formatting text',
            content: (
               <p>
                  Use italic, underline and cross-out only when the original
                  shows them. See the Shortcuts page for the key combinations.
               </p>
            ),
         },
         {
            id: 'line-breaks',
            title: 'Line breaks',
            content: (
               <p>
                  Keep the line breaks of the original page.
                  {/* CONFIRM: your actual rule */}
               </p>
            ),
         },
      ],
   },
   {
      id: 'reading-cursive',
      title: 'Reading cursive handwriting',
      sections: [
         {
            id: 'formatting',
            title: 'Formatting text',
            content: (
               <p>
                  Use italic, underline and cross-out only when the original
                  shows them. See the Shortcuts page for the key combinations.
               </p>
            ),
         },
         {
            id: 'line-breaks',
            title: 'Line breaks',
            content: (
               <p>
                  Keep the line breaks of the original page.
                  {/* CONFIRM: your actual rule */}
               </p>
            ),
         },
      ],
   },
   {
      id: 'shortcuts',
      title: 'Shortcuts',
      sections: [
         {
            id: 'transcription-shortcuts',
            title: 'Transcription shortcuts',
            content: (
               <dl className="rounded-lg border bg-white/50 dark:bg-muted/30 px-4">
                  <ShortcutRow
                     label="Save transcription"
                     keys={
                        <>
                           <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>
                        </>
                     }
                  />
                  <ShortcutRow
                     label="Submit transcription"
                     keys={
                        <>
                           <Kbd>Ctrl</Kbd>+<Kbd>Enter</Kbd>
                        </>
                     }
                  />
                  <ShortcutRow
                     label="Italic"
                     keys={
                        <>
                           <Kbd>Ctrl</Kbd>+<Kbd>I</Kbd>
                        </>
                     }
                  />
                  <ShortcutRow
                     label="Underline"
                     keys={
                        <>
                           <Kbd>Ctrl</Kbd>+<Kbd>U</Kbd>
                        </>
                     }
                  />
                  <ShortcutRow
                     label="Cross out"
                     keys={
                        <>
                           <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>X</Kbd>
                        </>
                     }
                  />
               </dl>
            ),
         },
         {
            id: 'navigation-shortcuts',
            title: 'Navigation shortcuts',
            content: (
               <dl className="rounded-lg border bg-white/50 dark:bg-muted/30 px-4">
                  <ShortcutRow
                     label="Previous page"
                     keys={
                        <>
                           <Kbd>Alt</Kbd>+
                           <Kbd>
                              <ArrowLeft size={12} aria-label="Left arrow" />
                           </Kbd>
                        </>
                     }
                  />
                  <ShortcutRow
                     label="Next page"
                     keys={
                        <>
                           <Kbd>Alt</Kbd>+
                           <Kbd>
                              <ArrowRight size={12} aria-label="Right arrow" />
                           </Kbd>
                        </>
                     }
                  />
               </dl>
            ),
         },
      ],
   },
   {
      id: 'how-to-review',
      title: 'How to review',
      sections: [
         {
            id: 'formatting',
            title: 'Formatting text',
            content: (
               <p>
                  Use italic, underline and cross-out only when the original
                  shows them. See the Shortcuts page for the key combinations.
               </p>
            ),
         },
         {
            id: 'line-breaks',
            title: 'Line breaks',
            content: (
               <p>
                  Keep the line breaks of the original page.
                  {/* CONFIRM: your actual rule */}
               </p>
            ),
         },
      ],
   },
];

function Kbd({ children }: { children: ReactNode }) {
   return (
      <kbd className="inline-flex items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 font-sans text-xs font-medium text-foreground">
         {children}
      </kbd>
   );
}

function ShortcutRow({ keys, label }: { keys: ReactNode; label: string }) {
   return (
      <div className="flex items-center justify-between gap-4 border-b py-2 last:border-b-0">
         <dt>{label}</dt>
         <dd className="flex items-center gap-1">{keys}</dd>
      </div>
   );
}
