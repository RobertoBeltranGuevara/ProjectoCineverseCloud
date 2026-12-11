(: Consulta XPath 2: Extraer directores con atributo de premio en películas del género "Sci-Fi" :)
(: Compatible con BaseX / XPath 2.0+ :)

/syndication_feed/movie[
  genres/genre = "Sci-Fi"
]/director[@award]/text()
