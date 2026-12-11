xquery version "3.1";

(: Transformación XQuery FLWOR -> JSON limpio para MongoDB :)
declare option output:method "json";
declare option output:indent "yes";

array {
  for $m in doc("syndication_feed.xml")/syndication_feed/movie
  where xs:decimal($m/criticRating) gt 7.5
  order by xs:integer($m/@releaseYear) descending
  return map {
    "_id": string($m/@id),
    "title": string($m/title),
    "release_year": xs:integer($m/@releaseYear),
    "distributor": string($m/@distributor),
    "critic_rating": xs:decimal($m/criticRating),
    "genres": array {
      for $g in $m/genres/genre
      return string($g)
    },
    "director": if ($m/director/@award) then map {
      "name": string($m/director),
      "country": string($m/director/@country),
      "award": string($m/director/@award)
    } else map {
      "name": string($m/director),
      "country": string($m/director/@country)
    },
    "cast": array {
      for $a in $m/castList/actor
      return map {
        "actor": string($a),
        "role": string($a/@role)
      }
    },
    "technical_specs": map {
      "resolution": string(($m/technicalSpecs/resolution, $m/streamProfile/resolution)[1]),
      "duration_minutes": xs:integer(($m/technicalSpecs/durationMinutes, $m/streamProfile/durationMinutes)[1]),
      "audio_tracks": array {
        for $t in $m/*/audioTracks/track
        return map {
          "lang": string($t/@lang),
          "format": string($t/@format)
        }
      }
    }
  }
}
