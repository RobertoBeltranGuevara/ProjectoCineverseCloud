xquery version "3.1";

(: Transformación XQuery FLWOR (salida XML limpia estándar, compatible con BaseX, Saxon y eXist-db):
   - Filtrar películas con calificación crítica mayor a 7.5
   - Ordenarlas descendentemente por año de estreno
:)

<catalog_ingest>
{
  for $m in doc("syndication_feed.xml")/syndication_feed/movie
  where xs:decimal($m/criticRating) gt 7.5
  order by xs:integer($m/@releaseYear) descending
  return
    <media_item id="{ data($m/@id) }">
      <title>{ data($m/title) }</title>
      <release_year>{ xs:integer($m/@releaseYear) }</release_year>
      <distributor>{ data($m/@distributor) }</distributor>
      <critic_rating>{ xs:decimal($m/criticRating) }</critic_rating>
      <genres>{ $m/genres/genre }</genres>
      <director country="{ data($m/director/@country) }">
        { if ($m/director/@award) then attribute award { data($m/director/@award) } else () }
        { data($m/director) }
      </director>
      <technical_specs>
        <resolution>{ data(($m/technicalSpecs/resolution, $m/streamProfile/resolution)[1]) }</resolution>
        <duration_minutes>{ xs:integer(($m/technicalSpecs/durationMinutes, $m/streamProfile/durationMinutes)[1]) }</duration_minutes>
        <audio_tracks>
          {
            for $t in $m/*/audioTracks/track
            return <track lang="{ data($t/@lang) }" format="{ data($t/@format) }" />
          }
        </audio_tracks>
      </technical_specs>
    </media_item>
}
</catalog_ingest>
