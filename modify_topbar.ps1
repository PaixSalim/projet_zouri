
 = 'src/components/layout/TopBar.jsx'
 = Get-Content -Path  -Raw
if (-not ( -match 'const \{ setCasa, setCasaId \} = useCasa\(\)')) {
     =  -replace 'const \{ entrepriseActuelle, entreprises, changerEntreprise \} = useEntreprise\(\)', 'const { entrepriseActuelle, entreprises, changerEntreprise } = useEntreprise()
  const { setCasa, setCasaId } = useCasa()'
}
 =  -replace 'console\.log\(\'entreprises:\', entreprises, typeof entreprises\);', ''
[System.IO.File]::WriteAllText(, )

