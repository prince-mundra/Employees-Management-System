const StatCard = ({ label, value, icon: Icon, accent = "indigo" }) => {
    const accents = {
        indigo: { bg: "bg-violet-50", text: "text-[#5b3df5]", dot: "bg-[#5b3df5]" },
        emerald: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-500" },
        amber: { bg: "bg-amber-50", text: "text-amber-600", dot: "bg-amber-500" },
        rose: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-500" },
    };
    const colors = accents[accent] || accents.indigo;

    return (
        <div className="card card-hover p-5 min-h-[118px] flex items-center justify-between dark:bg-slate-900 dark:border-slate-800">
            <div>
                <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                </div>
                <p className="mt-3 text-[26px] leading-7 font-semibold tracking-[-0.03em] text-slate-900 dark:text-white">{value}</p>
            </div>
            {Icon && <div className={`w-11 h-11 rounded-[9px] flex items-center justify-center ${colors.bg} ${colors.text} dark:bg-slate-800`}><Icon size={21} strokeWidth={2} /></div>}
        </div>
    );
};

export default StatCard;
