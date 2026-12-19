import { DEFAULT_VIEW, useViewerStore } from '@/store/useViewerStore';
import type { PageBase } from '@shared';
import {
   FlipVertical2,
   Maximize,
   Minimize,
   RotateCcw,
   RotateCcwSquare,
   RotateCwSquare,
   SlidersHorizontal,
   ZoomIn,
   ZoomOut,
} from 'lucide-react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import {
   TransformWrapper,
   TransformComponent,
   useControls,
   useTransformEffect,
} from 'react-zoom-pan-pinch';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import { useViewerShortcuts } from '@/hooks/useViewerShortcuts';

const ICON_SIZE = 26;
const ICON_STYLE = 'hover:text-primary transition duration-100 p-1 rounded-md';

const Control = ({
   label,
   children,
   handler,
}: {
   label: string;
   children: ReactNode;
   handler: () => void;
}) => {
   return (
      <Tooltip>
         <TooltipTrigger
            render={
               <button type="button" onClick={handler} aria-label={label}>
                  {children}
               </button>
            }
         />
         <TooltipContent>
            <span>{label}</span>
         </TooltipContent>
      </Tooltip>
   );
};

function FilterSlider({
   label,
   value,
   min,
   max,
   autoFocus,
   onChange,
}: {
   label: string;
   value: number;
   min: number;
   max: number;
   autoFocus?: boolean;
   onChange: (v: number) => void;
}) {
   return (
      <label className="flex items-center justify-between gap-3 text-sm">
         <span className="w-20">{label}</span>
         <input
            type="range"
            min={min}
            autoFocus={autoFocus}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="flex-1 accent-primary"
         />
         <span className="w-10 text-right tabular-nums text-muted-foreground">
            {value}%
         </span>
      </label>
   );
}

const Controls = ({
   pageId,
   isFullscreen,
   onToggleFullscreen,
   filtersOpen,
   setFiltersOpen,
}: {
   pageId: string;
   isFullscreen: boolean;
   onToggleFullscreen: () => void;
   filtersOpen: boolean;
   setFiltersOpen: (open: boolean) => void;
}) => {
   const { zoomIn, zoomOut, setTransform } = useControls();
   const { resetViewerState, setView, views } = useViewerStore();

   const view = views[pageId] ?? DEFAULT_VIEW;

   const rotate = (delta: number) =>
      setView(pageId, { rotation: view.rotation + delta });

   return (
      <div
         className="absolute left-1/2 top-4 z-10 -translate-x-1/2"
         onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

            const sliders = Array.from(
               e.currentTarget.querySelectorAll<HTMLInputElement>(
                  'input[type=range]',
               ),
            );
            const i = sliders.indexOf(
               document.activeElement as HTMLInputElement,
            );
            if (i === -1) return;

            e.preventDefault(); // stops the value from changing
            const next = e.key === 'ArrowDown' ? i + 1 : i - 1;
            sliders[(next + sliders.length) % sliders.length].focus();
         }}
      >
         <div className="tools flex items-center justify-center gap-2 rounded-full bg-secondary px-4 py-1 shadow-md">
            <Control label="Zoom in" handler={() => zoomIn()}>
               <ZoomIn size={ICON_SIZE} className={ICON_STYLE} />
            </Control>

            <Control label="Zoom out" handler={() => zoomOut()}>
               <ZoomOut size={ICON_SIZE} className={ICON_STYLE} />
            </Control>

            <Control label="Rotate left" handler={() => rotate(-90)}>
               <RotateCcwSquare size={ICON_SIZE} className={ICON_STYLE} />
            </Control>

            <Control label="Rotate right" handler={() => rotate(90)}>
               <RotateCwSquare size={ICON_SIZE} className={ICON_STYLE} />
            </Control>

            <Control
               label="Flip horizontally"
               handler={() => setView(pageId, { flipped: !view.flipped })}
            >
               <FlipVertical2
                  size={ICON_SIZE}
                  className={`${ICON_STYLE} ${view.flipped ? 'text-primary' : ''}`}
               />
            </Control>

            <Control
               label="Image filters"
               handler={() => setFiltersOpen(!filtersOpen)}
            >
               <SlidersHorizontal
                  size={ICON_SIZE}
                  className={`${ICON_STYLE} ${filtersOpen ? 'text-primary' : ''}`}
               />
            </Control>

            <Control
               label="Reset"
               handler={() => {
                  resetViewerState(pageId);
                  setTransform(0, 0, 1);
               }}
            >
               <RotateCcw size={ICON_SIZE} className={ICON_STYLE} />
            </Control>

            {document.fullscreenEnabled && (
               <Tooltip>
                  <TooltipTrigger
                     render={
                        <button
                           type="button"
                           onClick={onToggleFullscreen}
                           aria-label={
                              isFullscreen
                                 ? 'Exit fullscreen'
                                 : 'Enter fullscreen'
                           }
                        >
                           {isFullscreen ? (
                              <Minimize
                                 size={ICON_SIZE}
                                 className={ICON_STYLE}
                              />
                           ) : (
                              <Maximize
                                 size={ICON_SIZE}
                                 className={ICON_STYLE}
                              />
                           )}
                        </button>
                     }
                  />
                  <TooltipContent>
                     <span>Fullscreen</span>
                  </TooltipContent>
               </Tooltip>
            )}
         </div>

         {filtersOpen && (
            <div className="mx-auto mt-2 w-72 space-y-2 rounded-lg bg-secondary p-3 shadow-md">
               <FilterSlider
                  label="Brightness"
                  value={view.brightness}
                  min={50}
                  max={200}
                  autoFocus
                  onChange={(brightness) => setView(pageId, { brightness })}
               />
               <FilterSlider
                  label="Contrast"
                  value={view.contrast}
                  min={50}
                  max={200}
                  onChange={(contrast) => setView(pageId, { contrast })}
               />
               <FilterSlider
                  label="Grayscale"
                  value={view.grayscale}
                  min={0}
                  max={100}
                  onChange={(grayscale) => setView(pageId, { grayscale })}
               />
               <FilterSlider
                  label="Invert"
                  value={view.invert}
                  min={0}
                  max={100}
                  onChange={(invert) => setView(pageId, { invert })}
               />
            </div>
         )}
      </div>
   );
};

const TransformTracker = ({ pageId }: { pageId: string }) => {
   const { setViewerState } = useViewerStore();

   useTransformEffect(({ state }) => {
      setViewerState(pageId, {
         scale: state.scale,
         positionX: state.positionX,
         positionY: state.positionY,
      });
   });

   return null;
};

function ViewerShortcuts({
   pageId,
   onToggleFullscreen,
   filtersOpen,
   setFiltersOpen,
   onUse,
}: {
   pageId: string;
   onToggleFullscreen: () => void;
   filtersOpen: boolean;
   setFiltersOpen: (open: boolean) => void;
   onUse: () => void;
}) {
   const { zoomIn, zoomOut, setTransform } = useControls();
   const { setView, views } = useViewerStore();
   const view = views[pageId] ?? DEFAULT_VIEW;

   useViewerShortcuts(
      {
         '+': () => zoomIn(),
         '-': () => zoomOut(),
         '0': () => {
            if (filtersOpen) {
               setView(pageId, {
                  brightness: DEFAULT_VIEW.brightness,
                  contrast: DEFAULT_VIEW.contrast,
                  grayscale: DEFAULT_VIEW.grayscale,
                  invert: DEFAULT_VIEW.invert,
               });
            } else {
               setTransform(0, 0, 1);
               setView(pageId, {
                  rotation: DEFAULT_VIEW.rotation,
                  flipped: DEFAULT_VIEW.flipped,
               });
            }
         },
         l: () => setView(pageId, { rotation: view.rotation - 90 }),
         r: () => setView(pageId, { rotation: view.rotation + 90 }),
         h: () => setView(pageId, { flipped: !view.flipped }),
         i: () => setFiltersOpen(!filtersOpen),
         g: () =>
            setView(pageId, { grayscale: view.grayscale === 0 ? 100 : 0 }),
         n: () => setView(pageId, { invert: view.invert === 0 ? 100 : 0 }),
         ...(filtersOpen && { escape: () => setFiltersOpen(false) }),
         ...(document.fullscreenEnabled && { f: onToggleFullscreen }),
      },
      onUse,
   );

   return null;
}

function PageViewer({ page }: { page: PageBase | undefined }) {
   const { viewers, focusMode, views } = useViewerStore();
   const savedState = viewers[page?.id ?? ''];
   const view = views[page?.id ?? ''] ?? DEFAULT_VIEW;
   const [isHovered, setIsHovered] = useState(false);
   const [isFullscreen, setIsFullscreen] = useState(false);
   const [filtersOpen, setFiltersOpen] = useState(false);

   const containerRef = useRef<HTMLDivElement>(null);
   const [keyboardActive, setKeyboardActive] = useState(false);
   const hideTimer = useRef<number>(undefined);

   useEffect(() => {
      const el = containerRef.current;
      const onChange = () => setIsFullscreen(document.fullscreenElement === el);
      document.addEventListener('fullscreenchange', onChange);
      return () => {
         document.removeEventListener('fullscreenchange', onChange);
         if (document.fullscreenElement === el) {
            document.exitFullscreen().catch(() => {});
         }
      };
   }, []);

   const flashControls = () => {
      setKeyboardActive(true);
      window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(
         () => setKeyboardActive(false),
         2500,
      );
   };

   useEffect(() => () => window.clearTimeout(hideTimer.current), []);

   function toggleFullscreen() {
      if (document.fullscreenElement) {
         document.exitFullscreen().catch(() => {});
      } else {
         containerRef.current?.requestFullscreen().catch(() => {});
      }
   }

   if (!page) return null;

   const fill = focusMode || isFullscreen;

   return (
      <div
         ref={containerRef}
         className={`bg-background dark:bg-muted flex justify-center shadow-lg items-center rounded-md overflow-hidden relative ${
            isFullscreen
               ? 'h-screen w-full'
               : focusMode
                 ? 'h-full min-h-0'
                 : 'min-h-130'
         }`}
         onMouseEnter={() => setIsHovered(true)}
         onMouseLeave={() => setIsHovered(false)}
      >
         <TransformWrapper
            limitToBounds={false}
            initialScale={savedState?.scale ?? 1}
            initialPositionX={savedState?.positionX ?? 0}
            initialPositionY={savedState?.positionY ?? 0}
            panning={{ disabled: false, velocityDisabled: true }}
            minScale={0.8}
            animation={{
               disabled: false,
               duration: 300,
               animationType: 'easeOut',
            }}
            doubleClick={{ disabled: false, step: 0.3, animationTime: 300 }}
            wheel={{ disabled: false, step: 0.003, smoothStep: 0.002 }}
            wrapperStyle={{
               width: '100%',
               height: '100%',
               minHeight: fill ? 0 : '520px',
            }}
            contentStyle={{
               width: '100%',
               height: '100%',
               minHeight: fill ? 0 : '520px',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center',
            }}
         >
            <ViewerShortcuts
               pageId={page.id}
               onToggleFullscreen={toggleFullscreen}
               filtersOpen={filtersOpen}
               setFiltersOpen={setFiltersOpen}
               onUse={flashControls}
            />

            {(isHovered || keyboardActive || filtersOpen) && (
               <Controls
                  pageId={page.id}
                  isFullscreen={isFullscreen}
                  onToggleFullscreen={toggleFullscreen}
                  filtersOpen={filtersOpen}
                  setFiltersOpen={setFiltersOpen}
               />
            )}

            <TransformTracker pageId={page.id} />
            <TransformComponent
               wrapperStyle={{
                  width: '100%',
                  height: '100%',
                  minHeight: fill ? 0 : '520px',
               }}
               contentStyle={{
                  width: '100%',
                  height: '100%',
                  minHeight: fill ? 0 : '520px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
               }}
            >
               <img
                  src={page.imageUrl}
                  alt={page.title}
                  className={`w-fit shadow-md transition-[transform,filter] duration-200 ${
                     fill ? 'max-h-full' : 'max-h-[70vh]'
                  }`}
                  style={{
                     transform: `rotate(${view.rotation}deg) scaleX(${view.flipped ? -1 : 1})`,
                     filter: `brightness(${view.brightness}%) contrast(${view.contrast}%) grayscale(${view.grayscale}%) invert(${view.invert}%)`,
                  }}
               />
            </TransformComponent>
         </TransformWrapper>
      </div>
   );
}

export default PageViewer;
