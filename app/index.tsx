// app/(tabs)/index.tsx
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Link } from 'expo-router';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = 140;
const CARD_HEIGHT = 210;
const SPACING = 12;

// TMDB config
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'; // w500 is good size/quality balance
const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5NmI2NTUzN2ZhOWNjY2EyNzhlMWQwMDBkYzI3NWI1OCIsIm5iZiI6MTcyNDE1MTk1MC45NzQwMDAyLCJzdWIiOiI2NmM0Nzg4ZTY2MmNmYjY3MjA5NzBjMDIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.bPkAFHZVOVWTEIWynGPrHYMJXZ0LXTFYjPMDERa1npA'; // move to .env later!

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  overview?: string;
  vote_average?: number;
};

export default function MoviesScreen() {
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const url = `https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc`;
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${API_KEY}`,
          },
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        setPopularMovies(json.results || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load movies');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPopular();
  }, []);

  const renderMovieCard = ({ item }: { item: Movie }) => {
    const posterUri = item.poster_path
      ? `${TMDB_IMAGE_BASE}${item.poster_path}`
      : 'https://via.placeholder.com/140x210?text=No+Poster';

    return (
      <Link href={`/movie/${item.id}`} asChild>
        <Pressable
          style={({ pressed }) => [
            styles.cardWrapper,
            pressed && { opacity: 0.85, transform: [{ scale: 0.94 }] },
          ]}
        >
          <View style={styles.card}>
            <Image
              source={{ uri: posterUri }}
              style={styles.poster}
              contentFit="cover"
              transition={400}
              cachePolicy="memory-disk"
            />
            <View style={styles.titleContainer}>
              <ThemedText numberOfLines={2} style={styles.movieTitle}>
                {item.title}
              </ThemedText>
            </View>
          </View>
        </Pressable>
      </Link>
    );
  };

  const renderSection = ({
    title,
    data,
  }: {
    title: string;
    data: Movie[];
  }) => (
    <View>
      <View style={styles.sectionHeader}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          {title}
        </ThemedText>
        <Link
          href={`/movies?category=${title.toLowerCase().replace(/\s+/g, '-')}`}
          asChild
        >
          <TouchableOpacity activeOpacity={0.7}>
            <ThemedText style={styles.viewAll}>View All</ThemedText>
          </TouchableOpacity>
        </Link>
      </View>

      <FlatList
        data={data}
        renderItem={renderMovieCard}
        keyExtractor={(item) => String(item.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.flatListContent}
        initialNumToRender={6}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#0A0A0A', dark: '#000000' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
          contentFit="contain"
        />
      }
    >
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.heroTitle}>
          Discover Movies
        </ThemedText>
        <ThemedText style={styles.heroSubtitle}>
          Find your next favorite film and trailer
        </ThemedText>

        {loading ? (
          <ActivityIndicator size="large" color="#BB86FC" style={{ margin: 40 }} />
        ) : error ? (
          <ThemedText style={{ color: 'red', textAlign: 'center', margin: 20 }}>
            {error}
          </ThemedText>
        ) : (
          <>
            {renderSection({
              title: 'Popular Right Now',
              data: popularMovies.slice(0, 10), // top 10 for clean scroll
            })}

            {/* Placeholder sections – replace later with real fetches */}
            {renderSection({
              title: 'Trending',
              data: popularMovies.slice(5, 15).reverse(), // temp shuffle
            })}

            {renderSection({
              title: 'Top Rated',
              data: popularMovies, // temp
            })}

            {renderSection({
              title: 'Coming Soon',
              data: popularMovies.slice(3, 13), // temp
            })}
          </>
        )}

        <View style={{ height: 100 }} />
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  heroTitle: {
    fontSize: 32,
    marginTop: 12,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  viewAll: {
    color: '#BB86FC',
    fontWeight: '600',
    fontSize: 15,
  },
  flatListContent: {
    paddingRight: 16,
  },
  cardWrapper: {
    marginRight: SPACING,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  poster: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  titleContainer: {
    padding: 10,
    paddingTop: 8,
  },
  movieTitle: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
  reactLogo: {
    height: 140,
    width: 240,
    bottom: -20,
    left: -20,
    position: 'absolute',
    opacity: 0.12,
  },
});