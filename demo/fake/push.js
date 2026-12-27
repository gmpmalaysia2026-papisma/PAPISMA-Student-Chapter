// Notifikasi peranti disimulasikan oleh demo/main.jsx.
let on = true
export const isInstalled = () => true
export const isOn = () => on
export const pushState = async () => (on ? 'on' : 'off')
export const enablePush = async () => { on = true; return 'on' }
export const disablePush = async () => { on = false; return 'off' }
export const syncPush = async () => {}
