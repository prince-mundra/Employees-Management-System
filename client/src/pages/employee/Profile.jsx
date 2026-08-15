import { useEffect, useState } from "react";
import { Camera, Save } from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../api/axios.js";
import Loader from "../../components/Loader.jsx";

const blankForm = {
    firstName: "", lastName: "", phone: "", bio: "", image: "", address: "", experience: "",
    emergencyContact: { name: "", phone: "", relationship: "" },
    socialLinks: { linkedin: "", github: "", website: "" },
};

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState(blankForm);
    const [skillsInput, setSkillsInput] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get("/employees/me/profile").then((response) => {
            const data = response.data;
            setProfile(data);
            setForm({
                ...blankForm,
                ...data,
                emergencyContact: { ...blankForm.emergencyContact, ...data.emergencyContact },
                socialLinks: { ...blankForm.socialLinks, ...data.socialLinks },
            });
            setSkillsInput((data.skills || []).join(", "));
        }).catch(() => toast.error("Unable to load your profile"));
    }, []);

    const updateNestedField = (group, field, value) => setForm({ ...form, [group]: { ...form[group], [field]: value } });

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            const response = await api.put("/employees/me/profile", {
                ...form,
                skills: skillsInput.split(",").map((skill) => skill.trim()).filter(Boolean),
            });
            setProfile(response.data);
            setForm((currentForm) => ({ ...currentForm, ...response.data }));
            toast.success("Profile updated successfully");
        } catch (error) {
            toast.error(error.response?.data?.message || "Unable to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (!profile) return <Loader />;
    const initials = `${form.firstName?.[0] || ""}${form.lastName?.[0] || ""}`.toUpperCase();

    return (
        <div className="animate-fade-in max-w-4xl">
            <div className="page-header">
                <h1 className="page-title">My Profile</h1>
                <p className="page-subtitle">Keep your personal and professional information current.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <section className="card p-7 dark:bg-slate-900 dark:border-slate-800">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                        <div className="relative">
                            {form.image ? <img src={form.image} alt="Profile" className="w-20 h-20 object-cover rounded-2xl border border-slate-200 dark:border-slate-700" /> : <div className="w-20 h-20 rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center text-2xl font-bold">{initials}</div>}
                            <Camera className="absolute -bottom-1 -right-1 p-1.5 w-7 h-7 rounded-full bg-indigo-600 text-white" />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{profile.firstName} {profile.lastName}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{profile.position} · {profile.department}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
                        </div>
                        <div className="w-full sm:w-80"><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Profile Picture URL</label><input type="url" value={form.image || ""} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://..." /></div>
                    </div>
                </section>

                <section className="card p-7 dark:bg-slate-900 dark:border-slate-800">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">Personal Details</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">First Name</label><input value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Last Name</label><input value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Phone</label><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Address</label><input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></div>
                        <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Bio</label><textarea rows={4} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="Tell your team a little about yourself" /></div>
                    </div>
                </section>

                <section className="card p-7 dark:bg-slate-900 dark:border-slate-800">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">Professional Information</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Skills</label><input value={skillsInput} onChange={(event) => setSkillsInput(event.target.value)} placeholder="React, Node.js, Leadership" /><p className="text-xs text-slate-500 mt-1">Separate skills using commas.</p></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Experience</label><input value={form.experience} onChange={(event) => setForm({ ...form, experience: event.target.value })} placeholder="e.g. 5 years in software development" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">LinkedIn URL</label><input type="url" value={form.socialLinks.linkedin} onChange={(event) => updateNestedField("socialLinks", "linkedin", event.target.value)} placeholder="https://linkedin.com/in/..." /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">GitHub URL</label><input type="url" value={form.socialLinks.github} onChange={(event) => updateNestedField("socialLinks", "github", event.target.value)} placeholder="https://github.com/..." /></div>
                        <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Website URL</label><input type="url" value={form.socialLinks.website} onChange={(event) => updateNestedField("socialLinks", "website", event.target.value)} placeholder="https://your-site.com" /></div>
                    </div>
                </section>

                <section className="card p-7 dark:bg-slate-900 dark:border-slate-800">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">Emergency Contact</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Name</label><input value={form.emergencyContact.name} onChange={(event) => updateNestedField("emergencyContact", "name", event.target.value)} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Phone</label><input value={form.emergencyContact.phone} onChange={(event) => updateNestedField("emergencyContact", "phone", event.target.value)} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Relationship</label><input value={form.emergencyContact.relationship} onChange={(event) => updateNestedField("emergencyContact", "relationship", event.target.value)} /></div>
                    </div>
                </section>

                <div className="flex justify-end"><button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60"><Save size={16} />{saving ? "Saving..." : "Save Profile"}</button></div>
            </form>
        </div>
    );
};

export default Profile;
