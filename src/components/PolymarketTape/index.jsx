import React, { useState, useEffect, useRef } from 'react';
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import styles from './styles.module.css';
import GaugeChart from './GaugeChart';

const getGaugeColor = (percentage) => {
  const hue = percentage * 1.2;
  return `hsl(${hue}, 90%, 50%)`;
};

const isSafePolymarketImage = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('https://')) return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'polymarket.com' ||
        parsed.hostname.endsWith('.polymarket.com') ||
        parsed.hostname === 'polymarket-upload.s3.us-east-2.amazonaws.com')
    );
  } catch {
    return false;
  }
};

const PolymarketTape = () => {
  const [markets, setMarkets] = useState([]);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!ExecutionEnvironment.canUseDOM || !rootRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ExecutionEnvironment.canUseDOM) return;

    let isMounted = true;
    let retryTimer = null;
    let retryCount = 0;
    const MAX_RETRIES = 3;
    const controller = new AbortController();

    const scheduleRetry = () => {
      if (!isMounted || retryCount >= MAX_RETRIES) return;
      retryCount += 1;
      retryTimer = setTimeout(fetchMarkets, 5000);
    };

    const fetchMarkets = async () => {
      if (!isMounted) return;
      const apiUrl = 'https://gamma-api.polymarket.com/events?order=createdAt&ascending=false&limit=60';
      try {
        let response;
        try {
          response = await fetch(apiUrl, { signal: controller.signal });
          if (!response.ok) throw new Error('Direct fetch returned non-200');
        } catch (err) {
          if (err.name === 'AbortError') return;
          const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(apiUrl)}`;
          response = await fetch(proxyUrl, { signal: controller.signal });
          if (!response.ok) throw new Error('Proxy fetch failed');

          const proxyData = await response.json();
          const data = typeof proxyData.contents === 'string' ? JSON.parse(proxyData.contents) : null;
          processData(data);
          return;
        }

        const data = await response.json();
        processData(data);
      } catch (error) {
        if (error.name === 'AbortError') return;
        scheduleRetry();
      }
    };

    const processData = (data) => {
      if (!isMounted) return;
      if (!data || !Array.isArray(data) || data.length === 0) {
        scheduleRetry();
        return;
      }

      const formattedMarkets = data.slice(0, 60).map((event) => {
        try {
          const market = event.markets?.[0];
          const rawSlug = String(event?.slug || '');
          if (!market || !market.outcomes || !market.outcomePrices || !/^[a-zA-Z0-9_-]{1,200}$/.test(rawSlug)) return null;
          const outcomes = typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : market.outcomes;
          const outcomePrices = typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : market.outcomePrices;
          if (!Array.isArray(outcomes) || !Array.isArray(outcomePrices) || !outcomes.length || !outcomePrices.length) return null;
          const price = Number.parseFloat(outcomePrices[0]);
          if (Number.isNaN(price)) return null;
          const percentage = Math.max(0, Math.min(100, Math.round(price * 100)));
          const safeImage = isSafePolymarketImage(event.image) ? event.image : '';
          return {
            id: String(event.id || rawSlug).slice(0, 100),
            title: String(event.title || '').slice(0, 200),
            image: safeImage,
            url: `https://polymarket.com/event/${encodeURIComponent(rawSlug)}`,
            outcomePercentage: percentage,
            gaugeColor: getGaugeColor(percentage),
          };
        } catch {
          return null;
        }
      }).filter(Boolean);

      if (formattedMarkets.length === 0) {
        scheduleRetry();
      } else {
        setMarkets(formattedMarkets.slice(0, 10));
      }
    };

    fetchMarkets();

    return () => {
      isMounted = false;
      controller.abort();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [visible]);

  if (markets.length === 0) {
    return <div ref={rootRef} className={styles.tapeContainer} style={{ minHeight: '64px', backgroundColor: 'transparent' }} />;
  }

  const duplicatedMarkets = [...markets, ...markets];

  return (
    <div ref={rootRef} className={styles.tapeContainer}>
      <div className={styles.tape}>
        {duplicatedMarkets.map((market, index) => (
          <a href={market.url} target="_blank" rel="noopener noreferrer" key={`${market.id}-${index}`} className={styles.tapeItem}>
            {market.image && <img src={market.image} alt={market.title} className={styles.marketImage} referrerPolicy="no-referrer" loading="lazy" />}
            <span className={styles.title}>{market.title}</span>
            <GaugeChart
              percentage={market.outcomePercentage}
              gaugeColor={market.gaugeColor}
            />
          </a>
        ))}
      </div>
    </div>
  );
};

export default PolymarketTape;
