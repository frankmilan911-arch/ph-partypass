import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Edit3,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  School,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { buildWhatsAppSummary, copyTextSafely, NEIGHBORHOOD_OPTIONS } from '../data/seedData';
import { AppState, ChildProfile, ParentProfile } from '../types';
import { BottomSheet } from './BottomSheet';

interface ProfileTabProps {
  state: AppState;
  onUpdateParent: (updates: Partial<ParentProfile>) => void;
  onAddChild: (child: Omit<ChildProfile, 'id'>) => void;
  onDeleteChild: (childId: string) => void;
  onResetDemoData: () => void;
  onNotify: (msg: string) => void;
}

export function ProfileTab({
  state,
  onUpdateParent,
  onAddChild,
  onDeleteChild,
  onResetDemoData,
  onNotify,
}: ProfileTabProps) {
  const { parent, children } = state;
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [isAddChildOpen, setIsAddChildOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [sharePreview, setSharePreview] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Add Child Form
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('7');
  const [childSchool, setChildSchool] = useState('');
  const [childNotes, setChildNotes] = useState('');
  const [childCritical, setChildCritical] = useState(false);

  // Edit Parent Form
  const [parentName, setParentName] = useState(parent.name);
  const [parentPhone, setParentPhone] = useState(parent.phone);
  const [estateArea, setEstateArea] = useState(parent.estateArea);
  const [guardianName, setGuardianName] = useState(parent.secondaryGuardianName);
  const [guardianPhone, setGuardianPhone] = useState(parent.secondaryGuardianPhone);

  const handleShareWhatsApp = async () => {
    const summary = buildWhatsAppSummary(state);
    await copyTextSafely(summary);
    setSharePreview(summary);
    setCopiedSummary(true);
    onNotify('Live pass & Gate PIN summary copied for WhatsApp.');
    setTimeout(() => setCopiedSummary(false), 2600);
  };

  const handleAddChildSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !childSchool.trim()) return;
    onAddChild({
      name: childName,
      age: Number(childAge) || 6,
      school: childSchool,
      medicalNotes: childNotes.trim() || 'No known allergies',
      hasCriticalAllergy: childCritical,
    });
    setChildName('');
    setChildAge('7');
    setChildSchool('');
    setChildNotes('');
    setChildCritical(false);
    setIsAddChildOpen(false);
    onNotify('Child added to your family profile.');
  };

  const handleEditProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateParent({
      name: parentName.trim() || parent.name,
      phone: parentPhone.trim() || parent.phone,
      estateArea: estateArea.trim() || parent.estateArea,
      secondaryGuardianName: guardianName.trim() || parent.secondaryGuardianName,
      secondaryGuardianPhone: guardianPhone.trim() || parent.secondaryGuardianPhone,
    });
    setIsEditProfileOpen(false);
    onNotify('Family profile updated.');
  };

  return (
    <div className="fade-enter space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Family Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Verified parent details, allergy notes, and emergency contacts
        </p>
      </div>

      {/* Parent Card */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {!avatarFailed && parent.avatarUrl ? (
              <img
                src={parent.avatarUrl}
                alt={parent.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-emerald-100"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-display text-xl font-bold text-emerald-800">
                {parent.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{parent.verificationLabel}</span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 truncate">
                {parent.name}
              </h2>
              <p className="text-xs text-slate-500">{parent.verifiedSince}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setParentName(parent.name);
              setParentPhone(parent.phone);
              setEstateArea(parent.estateArea);
              setGuardianName(parent.secondaryGuardianName);
              setGuardianPhone(parent.secondaryGuardianPhone);
              setIsEditProfileOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Details
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm text-slate-700 sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="font-mono text-xs font-medium text-slate-800 tabular-nums">
              {parent.phone}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{parent.estateArea}</span>
          </div>
        </div>
      </section>

      {/* Primary WhatsApp Share CTA */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Share Live Pass via WhatsApp
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Copy a ready-to-send summary of every approved ride, driver plate, allergy note, and
              4-digit Gate PIN.
            </p>
          </div>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            {copiedSummary ? (
              <>
                <Check className="h-4 w-4 stroke-[2.5]" />
                Copied Summary
              </>
            ) : (
              <>
                <MessageCircle className="h-4 w-4" />
                Share Live Pass via WhatsApp
              </>
            )}
          </button>
        </div>
      </section>

      {/* Registered Children */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Registered Children ({children.length})
          </h2>
          <button
            type="button"
            onClick={() => setIsAddChildOpen(true)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Child
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {children.map((child) => (
            <article
              key={child.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">{child.name}</h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums">
                    Age {child.age}
                  </p>
                </div>
                {children.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteChild(child.id);
                      onNotify(`Removed ${child.name} from profile.`);
                    }}
                    aria-label={`Remove ${child.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-3 flex items-start gap-2 text-xs text-slate-600">
                <School className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>{child.school}</span>
              </div>

              <div
                className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                  child.hasCriticalAllergy
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-slate-200/80 bg-slate-50 text-slate-700'
                }`}
              >
                {child.hasCriticalAllergy ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <HeartPulse className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                )}
                <div>
                  <p className="font-semibold">
                    {child.hasCriticalAllergy ? 'Allergy Alert' : 'Medical Note'}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{child.medicalNotes}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Secondary Guardian */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                {parent.secondaryGuardianRelation}
              </p>
              <h3 className="font-display text-base font-bold text-slate-900">
                {parent.secondaryGuardianName}
              </h3>
              <a
                href={`tel:${parent.secondaryGuardianPhone.replace(/\s+/g, '')}`}
                className="mt-0.5 inline-block font-mono text-xs font-medium text-emerald-700 hover:underline tabular-nums"
              >
                {parent.secondaryGuardianPhone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Reset Demo State */}
      <div className="pt-1 pb-2 text-center">
        <button
          type="button"
          onClick={() => {
            onResetDemoData();
            onNotify('Demo data restored to defaults.');
          }}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Saved Demo Data
        </button>
      </div>

      {/* WhatsApp Summary Preview Modal */}
      <BottomSheet
        open={Boolean(sharePreview)}
        onClose={() => setSharePreview(null)}
        title="WhatsApp Summary Ready"
        subtitle="Copied to your clipboard. Paste into WhatsApp for family or the party host."
      >
        <div className="space-y-4">
          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
            {sharePreview}
          </pre>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={async () => {
                if (sharePreview) {
                  await copyTextSafely(sharePreview);
                  onNotify('Copied again to clipboard.');
                }
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Copy className="h-4 w-4" />
              Copy Again
            </button>
            <button
              type="button"
              onClick={() => setSharePreview(null)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Done
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Add Child Modal */}
      <BottomSheet
        open={isAddChildOpen}
        onClose={() => setIsAddChildOpen(false)}
        title="Register a Child"
        subtitle="Keep allergy and school notes visible to hosts and chaperones."
      >
        <form onSubmit={handleAddChildSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="child-name" className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="child-name"
                type="text"
                required
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="e.g. Kamsi Okafor"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="child-age" className="block text-xs font-semibold text-slate-700">
                Age
              </label>
              <input
                id="child-age"
                type="number"
                min={1}
                max={17}
                required
                value={childAge}
                onChange={(e) => setChildAge(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="child-school" className="block text-xs font-semibold text-slate-700">
              School in Port Harcourt
            </label>
            <input
              id="child-school"
              type="text"
              required
              value={childSchool}
              onChange={(e) => setChildSchool(e.target.value)}
              placeholder="e.g. Charles Dale Memorial, Igwuruta"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label htmlFor="child-medical" className="block text-xs font-semibold text-slate-700">
              Allergy / Medical Notes
            </label>
            <textarea
              id="child-medical"
              rows={2}
              value={childNotes}
              onChange={(e) => setChildNotes(e.target.value)}
              placeholder="e.g. Peanut allergy, lactose intolerant, or no known allergies"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-xs font-medium text-amber-900">
            <input
              type="checkbox"
              checked={childCritical}
              onChange={(e) => setChildCritical(e.target.checked)}
              className="h-4 w-4 rounded border-amber-300 text-emerald-600 focus:ring-emerald-600"
            />
            Highlight as critical allergy alert on Gate PIN passes
          </label>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsAddChildOpen(false)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Save Child
            </button>
          </div>
        </form>
      </BottomSheet>

      {/* Edit Parent Profile Modal */}
      <BottomSheet
        open={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="Edit Parent Details"
        subtitle="Changes sync directly into your WhatsApp Gate Pass summaries."
      >
        <form onSubmit={handleEditProfileSubmit} className="space-y-4">
          <div>
            <label htmlFor="edit-parent-name" className="block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              id="edit-parent-name"
              type="text"
              required
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-parent-phone"
                className="block text-xs font-semibold text-slate-700"
              >
                Phone Number
              </label>
              <input
                id="edit-parent-phone"
                type="tel"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label
                htmlFor="edit-estate-area"
                className="block text-xs font-semibold text-slate-700"
              >
                Home Estate / Area
              </label>
              <input
                id="edit-estate-area"
                type="text"
                list="ph-areas"
                required
                value={estateArea}
                onChange={(e) => setEstateArea(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              <datalist id="ph-areas">
                {NEIGHBORHOOD_OPTIONS.map((a) => (
                  <option key={a} value={`${a}, Port Harcourt`} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-sec-name" className="block text-xs font-semibold text-slate-700">
                Emergency Contact Name
              </label>
              <input
                id="edit-sec-name"
                type="text"
                required
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label
                htmlFor="edit-sec-phone"
                className="block text-xs font-semibold text-slate-700"
              >
                Emergency Contact Phone
              </label>
              <input
                id="edit-sec-phone"
                type="tel"
                required
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsEditProfileOpen(false)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
