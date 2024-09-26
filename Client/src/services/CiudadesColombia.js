const COLOMBIA_CITIES = 'https://raw.githubusercontent.com/marcovega/colombia-json/master/colombia.min.json'

export const getCities = async () => {
  const response = await fetch(COLOMBIA_CITIES)
  const data = await response.json()
  return data
}