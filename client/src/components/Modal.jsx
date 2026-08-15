import { X } from "lucide-react";

const Modal = ({ open, onClose, title, children, wide }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-[1px]">
            <div className="absolute inset-0" onClick={onClose} />
            <div className={`relative w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto rounded-[11px] border border-[#e7eaf1] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)] dark:bg-slate-900 dark:border-slate-700 animate-slide-up`}>
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e7eaf1] bg-white px-6 py-4 dark:bg-slate-900 dark:border-slate-800">
                    <h3 className="text-[17px] font-semibold text-slate-900 dark:text-white">{title}</h3>
                    <button onClick={onClose} className="w-8 h-8 grid place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label="Close modal">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
