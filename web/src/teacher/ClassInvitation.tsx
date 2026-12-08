import { useId, useMemo, useRef, useState } from 'react';
import qrcode from 'qrcode-generator';
import { CopyInviteLink } from '../components/CopyInviteLink.tsx';

function JoinQR({ href }: { href: string }) {
  const image = useMemo(() => {
    try {
      const code = qrcode(0, 'M');
      code.addData(href);
      code.make();
      return code.createDataURL(8, 32);
    } catch {
      return null;
    }
  }, [href]);
  return image && <img className="class-join-qr" src={image} alt="학생 참가 링크 QR 코드" />;
}

export function ClassInvitation({ code, title, studentBase, previewHref }: {
  code: string;
  title: string;
  studentBase: string;
  previewHref?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [projecting, setProjecting] = useState(false);
  const href = new URL(`${studentBase}index.html#class:${code}`, location.href).href;
  return <div className="teacher-invite">
    <span>학생 수업 코드</span>
    <strong className="code join-code">{code}</strong>
    <div className="teacher-invite-actions">
      <button type="button" ref={trigger} aria-haspopup="dialog" onClick={() => {
        setProjecting(true);
        dialog.current?.showModal();
      }}>교실에 크게 띄우기</button>
      <CopyInviteLink id="class-copy" href={href} label="참가 링크 복사" />
    </div>
    {previewHref && <a href={previewHref} target="_blank" rel="noopener">학생 참가 화면 열기</a>}
    <dialog ref={dialog} className="class-invite-board" aria-labelledby={titleId} onClose={() => {
      setProjecting(false);
      trigger.current?.focus({ preventScroll:true });
    }}>
      {projecting && <div className="class-invite-layout">
        <div>
          <h2 id={titleId}>{title}</h2>
          <p>QR을 찍거나 수업 코드를 입력하세요.</p>
          <strong className="class-invite-digits">{code}</strong>
        </div>
        <JoinQR href={href} />
      </div>}
      <form method="dialog"><button type="submit" autoFocus>교사 화면으로</button></form>
    </dialog>
  </div>;
}
