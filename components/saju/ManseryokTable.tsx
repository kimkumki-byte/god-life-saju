import type { ManseryokData } from '@/types';

interface Props { data: ManseryokData }

export default function ManseryokTable({ data }: Props) {
  const { yeonju, wolju, ilju, siju } = data;

  const pillars = [
    { label: '시주', data: siju, stemClass: 'pillar-gray', branchClass: 'pillar-gray', empty: !siju },
    { label: '일주', data: ilju, stemClass: 'pillar-purple', branchClass: 'pillar-purple', empty: false },
    { label: '월주', data: wolju, stemClass: 'pillar-blue', branchClass: 'pillar-blue', empty: false },
    { label: '연주', data: yeonju, stemClass: 'pillar-orange', branchClass: 'pillar-orange', empty: false },
  ];

  const rows: { label: string; key: string }[] = [
    { label: '', key: 'cheongan' },
    { label: '', key: 'jiji' },
    { label: '지장간', key: 'jijanggan' },
    { label: '삼성', key: 'samsing' },
    { label: '신살', key: 'sinksal' },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="manseryok-table">
        <thead>
          <tr>
            <th className="label-cell" />
            {pillars.map((p, i) => (
              <th key={i} className="pillar-header-cell">{p.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              <td className="label-cell">{row.label}</td>
              {pillars.map((p, pi) => {
                if (p.empty) {
                  return (
                    <td key={pi}
                      className={ri === 0 ? `stem-cell ${p.stemClass}` : ri === 1 ? `branch-cell ${p.branchClass}` : ''}
                      style={{ color: ri < 2 ? 'white' : '#bbb' }}>
                      -
                    </td>
                  );
                }
                const d = p.data!;
                if (ri === 0) {
                  return (
                    <td key={pi} className={`stem-cell ${p.stemClass}`}>
                      <div className="pillar-hanja">{d.cheongan}</div>
                      <div className="pillar-kor">{d.cheonganKor}</div>
                    </td>
                  );
                }
                if (ri === 1) {
                  return (
                    <td key={pi} className={`branch-cell ${p.branchClass}`}>
                      <div className="pillar-hanja">{d.jiji}</div>
                      <div className="pillar-kor">{d.jijiKor}</div>
                    </td>
                  );
                }
                const val = (d as unknown as Record<string, string>)[row.key] || '-';
                return <td key={pi} className="info-cell">{val}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
