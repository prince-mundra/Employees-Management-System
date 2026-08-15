import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#2f2f2f]">
      <div className="min-h-screen overflow-hidden bg-white grid grid-cols-1 lg:grid-cols-2">
        <section className="relative min-h-[44vh] lg:min-h-0 overflow-hidden bg-[#211d58] flex items-center px-9 py-16 sm:px-16 lg:px-20 xl:px-24">
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#5b3df5]/35 blur-[80px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(110,75,255,0.26),transparent_30%)]" />
          <div className="relative max-w-xl">
            <h1 className="text-[42px] sm:text-[54px] lg:text-[50px] xl:text-[58px] leading-[1.16] font-semibold tracking-[-0.04em] text-white">
              Employee
              <br />
              Management System
            </h1>
            <p className="max-w-md mt-8 text-[16px] sm:text-[17px] leading-7 text-indigo-100/70">
              Streamline your workforce operations, track attendance, manage
              payroll, and empower your team securely.
            </p>
          </div>
        </section>

        <section className="bg-white flex items-center justify-center px-7 py-16 sm:px-16 lg:px-20 xl:px-24">
          <div className="w-full max-w-[465px]">
            <h2 className="text-[30px] sm:text-[32px] leading-10 font-semibold tracking-[-0.035em] text-slate-950">
              Welcome Back
            </h2>
            <p className="mt-2 text-[15px] text-slate-500">
              Select your portal to securely access the system.
            </p>

            <div className="mt-11 space-y-4">
              <button
                onClick={() => navigate("/login?role=admin")}
                className="group w-full flex items-center justify-between rounded-[9px] border border-[#e1e4ec] bg-[#fcfcfd] px-6 py-[26px] text-left transition-all hover:border-[#5b3df5]/60 hover:bg-violet-50/35 hover:shadow-[0_8px_20px_rgba(91,61,245,0.06)]"
              >
                <span className="text-[17px] font-medium text-slate-800">
                  Admin Portal
                </span>
                <ArrowRight
                  size={19}
                  className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#5b3df5]"
                />
              </button>
              <button
                onClick={() => navigate("/login?role=employee")}
                className="group w-full flex items-center justify-between rounded-[9px] border border-[#e1e4ec] bg-[#fcfcfd] px-6 py-[26px] text-left transition-all hover:border-[#5b3df5]/60 hover:bg-violet-50/35 hover:shadow-[0_8px_20px_rgba(91,61,245,0.06)]"
              >
                <span className="text-[17px] font-medium text-slate-800">
                  Employee Portal
                </span>
                <ArrowRight
                  size={19}
                  className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#5b3df5]"
                />
              </button>
            </div>

            <p className="mt-12 text-[13px] text-slate-400">
              © 2026 PrinceMundra. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
