'use client';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { SajuProfile, RelationType } from '@/types';
import { saveProfile } from '@/lib/storage/sajuStorage';
import { lunarToSolar } from '@/lib/manseryok/lunarConverter';

const RELATIONS: RelationType[] = ['본인', '가족', '친구', '연인', '배우자', '자녀', '기타'];

const HOUR_BUTTONS = [
  { hanja: '子', korean: '자시', range: '00~02', time: '00:00' },
  { hanja: '丑', korean: '축시', range: '02~04', time: '02:00' },
  { hanja: '寅', korean: '인시', range: '04~06', time: '04:00' },
  { hanja: '卯', korean: '묘시', range: '06~08', time: '06:00' },
  { hanja: '辰', korean: '진시', range: '08~10', time: '08:00' },
  { hanja: '巳', korean: '사시', range: '10~12', time: '10:00' },
  { hanja: '午', korean: '오시', range: '12~14', time: '12:00' },
  { hanja: '未', korean: '미시', range: '14~16', time: '14:00' },
  { hanja: '申', korean: '신시', range: '16~18', time: '16:00' },
  { hanja: '酉', korean: '유시', range: '18~20', time: '18:00' },
  { hanja: '戌', korean: '술시', range: '20~22', time: '20:00' },
  { hanja: '亥', korean: '해시', range: '22~24', time: '22:00' },
];

interface SajuFormProps {
  onSave: () => void;
  onCancel: () => void;
}

export function SajuForm({ onSave, onCancel }: SajuFormProps) {
  const [form, setForm] = useState({
    name: '',
    relation: '본인' as RelationType,
    birthDate: '',
    calendarType: 'solar' as 'solar' | 'lunar',
    gender: 'female' as 'female' | 'male',
    knowsBirthTime: false,
    knowsExactTime: false,
    birthTime: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function formatBirthDate(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = '이름을 입력해주세요';
    else if (form.name.trim().length > 20) e.name = '이름은 20자 이하로 입력해주세요';
    if (!form.birthDate) {
      e.birthDate = '생년월일을 입력해주세요';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate)) {
      e.birthDate = 'YYYY-MM-DD 형식으로 입력해주세요';
    }
    if (form.knowsBirthTime && form.knowsExactTime && !form.birthTime) {
      e.birthTime = '시(時)를 선택해주세요';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave() {
    if (!validate()) return;

    let solarDate = form.birthDate;
    if (form.calendarType === 'lunar') {
      const [y, m, d] = form.birthDate.split('-').map(Number);
      const solar = lunarToSolar(y, m, d);
      if (solar) {
        solarDate = `${solar.year}-${String(solar.month).padStart(2, '0')}-${String(solar.day).padStart(2, '0')}`;
      }
    }

    const profile: SajuProfile = {
      id: uuidv4(),
      name: form.name.trim(),
      relation: form.relation,
      birthDate: solarDate,
      birthDateOriginal: form.birthDate,
      calendarType: form.calendarType,
      knowsBirthTime: form.knowsBirthTime,
      knowsExactTime: form.knowsExactTime,
      birthTime: (form.knowsBirthTime && form.knowsExactTime && form.birthTime) ? form.birthTime : null,
      gender: form.gender,
      createdAt: new Date().toISOString(),
    };

    saveProfile(profile);
    onSave();
  }

  return (
    <div className="p-4 space-y-5">
      {/* 이름 */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex justify-between mb-2">
          <label className="font-bold text-sm">이름</label>
          <span className="text-red-500 text-xs">⊗ 필수</span>
        </div>
        <input
          type="text"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-green-600"
          placeholder="이름을 입력하세요"
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">⚠ {errors.name}</p>}
      </div>

      {/* 관계 */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex justify-between mb-2">
          <label className="font-bold text-sm">관계</label>
          <span className="text-green-600 text-xs">✓</span>
        </div>
        <select
          value={form.relation}
          onChange={e => setForm({ ...form, relation: e.target.value as RelationType })}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none"
        >
          {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* 생년월일 */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex justify-between mb-2">
          <label className="font-bold text-sm">생년월일</label>
          <span className="text-red-500 text-xs">⊗ 필수</span>
        </div>
        <input
          type="text"
          value={form.birthDate}
          onChange={e => setForm({ ...form, birthDate: formatBirthDate(e.target.value) })}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-green-600"
          placeholder="YYYY-MM-DD"
        />
        {errors.birthDate && <p className="text-red-500 text-xs mt-1">⚠ {errors.birthDate}</p>}
      </div>

      {/* 태어난 시간 */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex justify-between mb-3">
          <label className="font-bold text-sm">태어난 시간을 아시나요?</label>
          <span className="text-red-500 text-xs">⊗ 필수</span>
        </div>
        <div className="flex gap-6 mb-3">
          {[true, false].map(v => (
            <label key={String(v)} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={form.knowsBirthTime === v}
                onChange={() => setForm({ ...form, knowsBirthTime: v })} />
              <span className="text-sm">{v ? '예' : '아니오'}</span>
            </label>
          ))}
        </div>

        {form.knowsBirthTime && (
          <>
            <div className="font-bold text-sm mb-2">정확한 시간을 아시나요?</div>
            <div className="flex gap-6 mb-3">
              {[true, false].map(v => (
                <label key={String(v)} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={form.knowsExactTime === v}
                    onChange={() => setForm({ ...form, knowsExactTime: v })} />
                  <span className="text-sm">{v ? '예' : '아니오'}</span>
                </label>
              ))}
            </div>

            {form.knowsExactTime && (
              <>
                <div className="grid grid-cols-4 gap-2">
                  {HOUR_BUTTONS.map(btn => (
                    <button
                      key={btn.time}
                      type="button"
                      onClick={() => setForm({ ...form, birthTime: btn.time })}
                      className={`border rounded p-2 text-center transition-colors ${
                        form.birthTime === btn.time
                          ? 'border-green-600 bg-green-50 text-green-700 font-bold'
                          : 'border-gray-300 text-gray-700 hover:border-green-400'
                      }`}
                    >
                      <div className="text-base font-bold">{btn.hanja}</div>
                      <div className="text-xs">{btn.korean}</div>
                      <div className="text-xs text-gray-400">{btn.range}</div>
                    </button>
                  ))}
                </div>
                {errors.birthTime && <p className="text-red-500 text-xs mt-1">⚠ {errors.birthTime}</p>}
              </>
            )}
          </>
        )}
      </div>

      {/* 달력 & 성별 */}
      <div className="border border-gray-200 rounded-lg p-4 space-y-4">
        <div>
          <div className="font-bold text-sm mb-2">달력 종류</div>
          <div className="flex gap-6">
            {(['solar', 'lunar'] as const).map(v => (
              <label key={v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={form.calendarType === v}
                  onChange={() => setForm({ ...form, calendarType: v })} />
                <span className="text-sm">{v === 'solar' ? '양력' : '음력'}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="font-bold text-sm mb-2">성별</div>
          <div className="flex gap-6">
            {(['female', 'male'] as const).map(v => (
              <label key={v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={form.gender === v}
                  onChange={() => setForm({ ...form, gender: v })} />
                <span className="text-sm">{v === 'female' ? '여자' : '남자'}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* 버튼 */}
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 border border-gray-300 rounded-lg py-3 text-sm font-bold text-gray-600">
          취소
        </button>
        <button onClick={handleSave}
          className="flex-1 rounded-lg py-3 text-sm font-bold"
          style={{ backgroundColor: '#F5C518' }}>
          저장하기
        </button>
      </div>
    </div>
  );
}
