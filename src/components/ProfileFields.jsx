import { STATES } from '../lib/constants'
import { dayKey } from '../lib/format'
import { useSite } from '../lib/site'
import { Field } from './ui'

const F = ['name', 'phone', 'dob', 'stateOrigin', 'address', 'campus', 'course', 'semester']
export const readProfile = (form) => {
  const d = new FormData(form)
  return Object.fromEntries(F.map((k) => [k, String(d.get(k) ?? '').trim().replace(k === 'address' ? /$^/ : /\s+/g, ' ')]))
}

export default function ProfileFields({ value = {}, lockIdentity }) {
  const { campuses, courses } = useSite()
  return (
    <>
      <Field label="Nama penuh" hint={lockIdentity ? 'Nama dipaparkan pada sijil. Hubungi admin untuk pembetulan.' : 'Seperti dalam kad pengenalan. Nama ini akan dicetak pada sijil.'}>
        <input name="name" required minLength={3} maxLength={120} autoComplete="name" defaultValue={value.name} readOnly={lockIdentity} />
      </Field>
      <div className="cols">
        <Field label="No. telefon"><input name="phone" type="tel" required pattern="\+?[0-9 \-]{8,19}" title="Contoh: 012-345 6789" placeholder="012-345 6789" autoComplete="tel" defaultValue={value.phone} /></Field>
        <Field label="Tarikh lahir"><input name="dob" type="date" required min="1950-01-01" max={dayKey(new Date())} autoComplete="bday" defaultValue={value.dob} readOnly={lockIdentity} /></Field>
        <Field label="Negeri asal">
          <select name="stateOrigin" required defaultValue={value.stateOrigin ?? ''}>
            <option value="" disabled>Pilih negeri</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Alamat tempat tinggal"><textarea name="address" required minLength={5} maxLength={300} autoComplete="street-address" defaultValue={value.address} /></Field>
      <div className="cols">
        <Field label="Kampus pengajian" hint="Pilih daripada cadangan atau taip sendiri.">
          <input name="campus" list="campuses" required minLength={2} maxLength={120} defaultValue={value.campus} />
        </Field>
        <Field label="Jurusan"><input name="course" list="courses" required minLength={2} maxLength={120} defaultValue={value.course} /></Field>
        <Field label="Semester">
          <select name="semester" required defaultValue={value.semester ?? ''}>
            <option value="" disabled>Pilih semester</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i}>{i + 1}</option>)}
            <option>Latihan industri</option>
            <option>Alumni</option>
          </select>
        </Field>
      </div>
      <datalist id="campuses">{campuses.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="courses">{courses.map((c) => <option key={c} value={c} />)}</datalist>
    </>
  )
}
