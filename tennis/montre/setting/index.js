AppSettingsPage({
  build(props) {
    return View({ style: { padding: '16px' } }, [
      Text({ paragraph: true }, 'Adresse affichée par le relais Tennis TV, par exemple 192.168.1.20'),
      TextInput({ label: 'Adresse du relais', settingsKey: 'adresse', subStyle: { padding: '10px', border: '1px solid #aab4c3' } }),
    ])
  },
})
