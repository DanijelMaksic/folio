import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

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

function GuideLink({
   guide,
   children,
}: {
   guide: string;
   children: ReactNode;
}) {
   const [, setSearchParams] = useSearchParams();

   const handleClick = () => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('guide', guide);
         return next;
      });
   };

   return (
      <button
         type="button"
         onClick={handleClick}
         className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
      >
         {children}
      </button>
   );
}

export const GUIDELINES_PAGES: GuidePage[] = [
   {
      id: 'getting-started',
      title: 'Getting Started',
      sections: [
         {
            id: 'why-transcribe',
            title: 'Why We Transcribe',
            content: (
               <>
                  <p>
                     Transcribing is making a written copy of something, such as
                     documents like letters, journals and ledgers. The goal of
                     transcribing is to make documents easily accessible and
                     full-text searchable. A document having a digital
                     transcription also means it won't get lost if something
                     happened to the physical copy.
                  </p>
                  <p className="pt-3">
                     Documents are transcribed by contributors and reviewd by
                     editors. It takes at least one contributor to transcribe a
                     page and at least one other editor to review and mark
                     approve it. Review process ensures transcriptions follow
                     the conventions and are accurate.
                  </p>
               </>
            ),
         },
         {
            id: 'first-transcription',
            title: 'Your First Transcription',
            content: (
               <>
                  <p>
                     In order to transcribe, you first need to sign up. Once you
                     create an account a 'Transcribe' tab will appear above each
                     page, where a transcription panel will be displayed. Type
                     into the text field and save your work. Every saved version
                     is kept in the 'My Revisions' tab.
                  </p>
                  <p className="pt-3">
                     After you transcribe the page, you can submit it. An editor
                     will then approve your transcription if it meets the
                     standards (to learn more about those rules, visit the{' '}
                     <GuideLink guide="conventions">
                        Transcription conventions
                     </GuideLink>{' '}
                     page). If the transcription doesn't meet the standards, it
                     will be rejected. You will be notified about the outcome by
                     email and in the dashboard page. You can then revise the
                     transcription and submit the corrected version.
                  </p>
               </>
            ),
         },
      ],
   },
   {
      id: 'basic-rules',
      title: 'Basic Rules',
      sections: [
         {
            id: 'original-spelling',
            title: 'Use the Original Spelling',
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
      title: 'Transcription Conventions',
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
      title: 'Reading Cursive Handwriting',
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
            title: 'Transcription Shortcuts',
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
            title: 'Navigation Shortcuts',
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
         {
            id: 'viewer-shortcuts',
            title: 'Viewer Shortcuts',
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
      title: 'How To Review',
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
