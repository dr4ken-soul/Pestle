'use client';
/*
 * Systaliko UI animated-menu, MIT licence. https://systaliko-ui.vercel.app
 * Changed for Pestle: colours and sizes use the app's tokens, the panel opens to its content height,
 * Escape closes it, focus returns to its button, and reduced motion opens it at once.
 */
import { cn } from '@/lib/utils';
import { cva, VariantProps } from 'class-variance-authority';
import {
  AnimatePresence,
  HTMLMotionProps,
  motion,
  MotionConfig,
  useReducedMotion,
  Variants,
} from 'motion/react';
import React from 'react';

/**
 * Calls back when a click lands outside an element.
 * @param callback What to do.
 * @param enabled Whether to listen.
 * @returns A ref for the element.
 */
export function useClickOutside<T extends HTMLElement>(
  callback: () => void,
  enabled = true,
) {
  const ref = React.useRef<T>(null);
  const callbackRef = React.useRef(callback);

  React.useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  React.useEffect(() => {
    if (!enabled) return;

    const handleClick = (event: MouseEvent) => {
      const element = ref.current;

      if (!element) return;

      if (!element.contains(event.target as Node)) {
        callbackRef.current();
      }
    };

    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [enabled]);

  return ref;
}
const menuListVariants = {
  open: {
    height: 'auto',
    transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
  },
  close: {
    height: 0,
    transition: { duration: 0.16, ease: [0.65, 0, 0.35, 1] },
  },
} as Variants;

const itemVariants = {
  initial: { opacity: 0 },
  enter: (i: number) => ({
    opacity: 1,
    transition: { delay: 0.06 + i * 0.04, duration: 0.16 },
  }),
  exit: { opacity: 0, transition: { duration: 0.1 } },
} as Variants;
interface AnimatedMenuContextValue {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  listId: string;
}
interface AnimatedMenuItemProps extends HTMLMotionProps<'div'> {
  order?: number;
  variants?: Variants;
}
interface AnimatedMenuButtonLabelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  closeLabel?: string;
  openLabel?: string;
}
const AnimatedMenuContext = React.createContext<
  AnimatedMenuContextValue | undefined
>(undefined);
/**
 * Reads the menu's state.
 * @returns The state and its setter.
 */
function useAnimatedMenuContext() {
  const context = React.useContext(AnimatedMenuContext);
  if (context === undefined) {
    throw new Error(
      'useAnimatedMenuContext must be used within an AnimatedMenuProvider',
    );
  }
  return context;
}
/**
 * Holds the menu's open state. Closing it always returns focus to its button.
 * @param props Props for the wrapper.
 * @returns The wrapper.
 */
export function AnimatedMenu({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const wasOpen = React.useRef(false);
  const listId = React.useId();
  const isReduced = useReducedMotion();
  const ref = useClickOutside<HTMLDivElement>(() => setIsOpen(false), isOpen);

  React.useEffect(() => {
    if (wasOpen.current && !isOpen) buttonRef.current?.focus();
    wasOpen.current = isOpen;
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  return (
    <AnimatedMenuContext.Provider value={{ isOpen, setIsOpen, buttonRef, listId }}>
      <MotionConfig skipAnimations={isReduced === true}>
        <div ref={ref} className={className} {...props}>
          {children}
        </div>
      </MotionConfig>
    </AnimatedMenuContext.Provider>
  );
}
const buttonIconVariants = cva(
  'flex flex-col gap-1.5 justify-center items-center p-1 relative *:bg-current',
  {
    variants: {
      size: {
        sm: '*:w-4 *:h-[1.5px] *:origin-[17%]',
        md: '*:w-6 *:h-0.5  *:origin-[25%]',
        lg: '*:w-8 *:h-0.5  *:origin-[33%]',
        xl: '*:w-10 *:h-1 *:origin-[31%]',
      },
    },
    defaultVariants: {
      size: 'sm',
    },
  },
);
/**
 * Two bars that cross when the menu opens.
 * @param props Icon props.
 * @returns The icon.
 */
export function AnimatedMenuButtonToggleIcon({
  className,
  size = 'sm',
  ...props
}: React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof buttonIconVariants>) {
  const { isOpen } = useAnimatedMenuContext();
  return (
    <div
      className={cn(
        buttonIconVariants({
          size,
          className,
        }),
      )}
      {...props}
    >
      <motion.span animate={isOpen ? { rotate: 45 } : { rotate: 0 }} />
      <motion.span animate={isOpen ? { rotate: -45 } : { rotate: 0 }} />
    </div>
  );
}
/**
 * Swaps the button's words when the menu opens.
 * @param props The two labels.
 * @returns The label.
 */
export function AnimatedMenuButtonLabel({
  closeLabel = 'Menu',
  openLabel = 'Close',
  className,
  ...props
}: AnimatedMenuButtonLabelProps) {
  const { isOpen } = useAnimatedMenuContext();
  return (
    <div
      className={cn(
        'text-sm font-medium overflow-hidden shrink-0 inline-grid grid-rows-1 grid-cols-1',
        className,
      )}
      {...props}
    >
      <AnimatePresence>
        <motion.span
          key={closeLabel}
          className="will-change-transform col-start-1 row-start-1"
          initial={{ y: '0%' }}
          animate={isOpen ? { y: '-100%' } : { y: '0%' }}
          exit={{ y: '-100%' }}
        >
          {closeLabel}
        </motion.span>
        <motion.span
          key={openLabel}
          className="will-change-transform col-start-1 row-start-1"
          initial={{ y: '100%' }}
          animate={isOpen ? { y: '0%' } : { y: '100%' }}
          exit={{ y: '100%' }}
        >
          {openLabel}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/**
 * The button that opens and closes the menu.
 * @param props Button props.
 * @returns The button.
 */
export function AnimatedMenuButton({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLButtonElement>) {
  const { isOpen, setIsOpen, buttonRef, listId } = useAnimatedMenuContext();
  const toggleMenu = () => setIsOpen((prevState) => !prevState);
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={listId}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      className={cn(
        'relative inline-flex size-11 items-center justify-center rounded-[2px] text-ink',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      )}
      onClick={toggleMenu}
      {...props}
    >
      <MotionConfig
        transition={{ duration: 0.16, ease: [0.65, 0, 0.35, 1] }}
      >
        {children}
      </MotionConfig>
    </button>
  );
}

/**
 * The panel that holds the links.
 * @param props Motion props.
 * @returns The panel.
 */
export function AnimatedMenuList({
  variants = menuListVariants,
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<'div'> & HTMLMotionProps<'div'>) {
  const { isOpen, listId } = useAnimatedMenuContext();
  return (
    <motion.div
      id={listId}
      className={cn(
        'absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-[2px] bg-ink text-paper',
        className,
      )}
      variants={variants}
      initial="close"
      animate={isOpen ? 'open' : 'close'}
      {...props}
    >
      <AnimatePresence>
        {isOpen && (children as React.ReactNode)}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * One line of the panel, revealed in order.
 * @param props Motion props and the order.
 * @returns The line.
 */
export function AnimatedMenuItem({
  order = 0,
  variants = itemVariants,
  ...props
}: AnimatedMenuItemProps) {
  return (
    <motion.div
      custom={order}
      variants={variants}
      initial="initial"
      animate="enter"
      exit="exit"
      {...props}
    />
  );
}

/**
 * Closes the menu when it is pressed. With `asChild` it adds that to the link inside it.
 * @param props Button props, or a single link as the child.
 * @returns The button or the link.
 */
export function CloseAnimatedMenu({
  className,
  asChild = false,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const { setIsOpen } = useAnimatedMenuContext();
  const closeMenu = () => setIsOpen(false);
  if (asChild) {
    return React.cloneElement(
      React.Children.only(children) as React.ReactElement<{ onClick?: () => void }>,
      { onClick: closeMenu },
    );
  }
  return (
    <button className={cn('appearance-none', className)} onClick={closeMenu} {...props}>
      {children}
    </button>
  );
}
