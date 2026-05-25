// app/(tabs)/movie/[id].tsx
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import WebView from "react-native-webview";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/";
const POSTER_SIZE = "w500";
const BACKDROP_SIZE = "w1280";

const API_KEY =
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NmI2NTUzN2ZhOWNjY2EyNzhlMWQwMDBkYzI3NWI1OCIsIm5iZiI6MTcyNDE1MTk1MC45NzQwMDAyLCJzdWIiOiI2NmM0Nzg4ZTY2MmNmYjY3MjA5NzBjMDIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.bPkAFHZVOVWTEIWynGPrHYMJXZ0LXTFYjPMDERa1npA"; // TODO: Move to env!

type Video = {
  key: string;
  name: string;
  site: string; // usually "YouTube"
  type: string; // "Trailer", "Teaser", etc.
};

type MovieDetails = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
  videos?: { results: Video[] };
};

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); // dynamic [id]
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchMovie = async () => {
      try {
        const url = `https://api.themoviedb.org/3/movie/${id}?append_to_response=videos&language=en-US`;
        const res = await fetch(url, {
          method: "GET",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_KEY}`,
          },
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data = await res.json();
        setMovie(data);
      } catch (err: any) {
        setError(err.message || "Failed to load movie details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator size="large" color="#BB86FC" />
      </ThemedView>
    );
  }

  if (error || !movie) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={{ color: "red" }}>
          {error || "Movie not found"}
        </ThemedText>
      </ThemedView>
    );
  }

  const posterUri = movie.poster_path
    ? `${TMDB_IMAGE_BASE}${POSTER_SIZE}${movie.poster_path}`
    : null;
  const backdropUri = movie.backdrop_path
    ? `${TMDB_IMAGE_BASE}${BACKDROP_SIZE}${movie.backdrop_path}`
    : null;

  // Filter trailers (official YouTube preferred)
  const trailers =
    movie.videos?.results?.filter(
      (v) =>
        v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
    ) || [];

  return (
    <ScrollView style={styles.container}>
      {/* Backdrop */}
      {backdropUri && (
        <Image
          source={{ uri: backdropUri }}
          style={styles.backdrop}
          contentFit="cover"
        />
      )}

      <ThemedView style={styles.content}>
        {/* Poster + Title */}
        <View style={styles.header}>
          {posterUri && (
            <Image
              source={{ uri: posterUri }}
              style={styles.poster}
              contentFit="cover"
            />
          )}
          <View style={styles.info}>
            <ThemedText type="title" style={styles.title}>
              {movie.title}
            </ThemedText>
            <ThemedText style={styles.meta}>
              {movie.release_date?.split("-")[0] || "N/A"} •{" "}
              {movie.vote_average?.toFixed(1)}/10 ({movie.vote_count} votes)
            </ThemedText>
            {movie.genres && (
              <ThemedText style={styles.genres}>
                {movie.genres.map((g) => g.name).join(" • ")}
              </ThemedText>
            )}
          </View>
        </View>

        {/* Overview */}
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Overview
        </ThemedText>
        <ThemedText style={styles.overview}>
          {movie.overview || "No overview available."}
        </ThemedText>

        {/* Trailers */}
        {trailers.length > 0 ? (
          <>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Trailers
            </ThemedText>
            {trailers.map((trailer) => (
              <View key={trailer.key} style={styles.trailerContainer}>
                <ThemedText style={styles.trailerName}>
                  {trailer.name}
                </ThemedText>
                <WebView
                  source={{
                    uri: `https://www.youtube.com/embed/${trailer.key}`,
                  }}
                  style={styles.webview}
                  allowsFullscreenVideo
                  javaScriptEnabled
                />
                {/* Optional: Open in YouTube app/browser */}
                <TouchableOpacity
                  style={styles.openButton}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.youtube.com/watch?v=${trailer.key}`,
                    )
                  }
                >
                  <ThemedText style={styles.openText}>
                    Open in YouTube
                  </ThemedText>
                </TouchableOpacity>
              </View>
            ))}
          </>
        ) : (
          <ThemedText style={styles.noTrailer}>
            No trailers available
          </ThemedText>
        )}

        <View style={{ height: 60 }} />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  backdrop: { width: "100%", height: 220, opacity: 0.7 },
  content: { padding: 16, marginTop: -60 },
  header: { flexDirection: "row", marginBottom: 24 },
  poster: { width: 140, height: 210, borderRadius: 12, marginRight: 16 },
  info: { flex: 1, justifyContent: "center" },
  title: { fontSize: 28, marginBottom: 8 },
  meta: { fontSize: 16, opacity: 0.8, marginBottom: 4 },
  genres: { fontSize: 14, opacity: 0.7 },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginVertical: 12 },
  overview: { fontSize: 16, lineHeight: 24, opacity: 0.9 },
  trailerContainer: { marginBottom: 24 },
  trailerName: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  webview: { width: "100%", height: 220, borderRadius: 12, overflow: "hidden" },
  openButton: { marginTop: 8, alignSelf: "flex-start" },
  openText: { color: "#BB86FC", fontWeight: "600" },
  noTrailer: { textAlign: "center", opacity: 0.7, marginVertical: 40 },
});
