import type { ReactNode, Ref } from 'react';

/** Two destinations, two fixed labels. The visible text is a prefix of the accessible name. */
const destinations = {
  shelf: { visible: '책장', name: '책장으로 돌아가기' },
  start: { visible: '첫 화면', name: '첫 화면으로 돌아가기' },
} as const;

export type ChapterNavProps = {
  to: keyof typeof destinations;
  /** A link when the back action is a route, a button when it changes screen state. */
  href?: string;
  onBack?(): void;
  backAttributes?: { [dataAttribute: `data-${string}`]: string };
  title?: ReactNode;
  /** Extra class on the title, for screens whose tests and styles already name it. */
  titleClassName?: string;
  /** Right-hand slot: synopsis button, the shared tool menu, and so on. */
  children?: ReactNode;
  actionsRef?: Ref<HTMLSpanElement>;
  label?: string;
  navAttributes?: { [dataAttribute: `data-${string}`]: string };
};

/**
 * Back | title | actions. Settings stays with the single global settings launcher
 * so each page keeps exactly one control named 설정.
 */
export function ChapterNav({ to, href, onBack, backAttributes, title, titleClassName, children, actionsRef, label = '이야기 이동', navAttributes }: ChapterNavProps) {
  const { visible, name } = destinations[to];
  const content = <><span aria-hidden="true">←</span><span>{visible}</span></>;
  return <nav {...navAttributes} className="chapter-nav ui-chapter-nav" aria-label={label}>
    {href !== undefined
      ? <a {...backAttributes} className="ui-chapter-nav__back" href={href} aria-label={name}>{content}</a>
      : <button {...backAttributes} type="button" className="ui-chapter-nav__back" aria-label={name} onClick={onBack}>{content}</button>}
    {title ? <span className={titleClassName ? `ui-chapter-nav__title ${titleClassName}` : 'ui-chapter-nav__title'}>{title}</span> : <span />}
    <span className="ui-chapter-nav__actions">{children}<span className="book-utilities" ref={actionsRef} /></span>
  </nav>;
}
