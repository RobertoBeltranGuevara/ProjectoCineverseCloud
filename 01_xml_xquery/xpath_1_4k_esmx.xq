(: Consulta XPath 1: Obtener títulos en resolución "4K-HDR" con pista de audio "es-MX" :)
(: Compatible con BaseX / XPath 2.0+ :)

/syndication_feed/movie[
  */resolution = "4K-HDR"
  and */audioTracks/track/@lang = "es-MX"
]/title/text()
