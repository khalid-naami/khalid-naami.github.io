import React, { useEffect, useRef, useState } from 'react';
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

export default function TickerTape() {
  const container = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ExecutionEnvironment.canUseDOM || !container.current) return;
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
    io.observe(container.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ExecutionEnvironment.canUseDOM || !container.current) {
      return;
    }

    let currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

    const createWidget = (theme) => {
      if (!container.current) return;
      while (container.current.firstChild) {
        container.current.removeChild(container.current.firstChild);
      }

      const widgetContainer = document.createElement('div');
      widgetContainer.className = 'tradingview-widget-container__widget';
      container.current.appendChild(widgetContainer);

      const copyright = document.createElement('div');
      copyright.className = 'tradingview-widget-copyright';
      copyright.style.opacity = '0';
      copyright.style.height = '0px';
      copyright.style.pointerEvents = 'none';
      const copyrightLink = document.createElement('a');
      copyrightLink.href = 'https://www.tradingview.com/';
      copyrightLink.rel = 'noopener noreferrer nofollow';
      copyrightLink.target = '_blank';
      const copyrightSpan = document.createElement('span');
      copyrightSpan.className = 'blue-text';
      copyrightSpan.textContent = 'Track all markets on TradingView';
      copyrightLink.appendChild(copyrightSpan);
      copyright.appendChild(copyrightLink);
      container.current.appendChild(copyright);

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
      script.type = 'text/javascript';
      script.async = true;

      const widgetConfig = {
        symbols: [
          { proName: 'FOREXCOM:SPXUSD', title: 'S&P 500 Index' },
          { proName: 'AMEX:SPY', title: 'SPY ETF' },
          { proName: 'FOREXCOM:NAS100', title: 'Nasdaq 100 Index' },
          { proName: 'NASDAQ:QQQ', title: 'QQQ ETF' },
          { proName: 'AMEX:DIA', title: 'DIA Dow ETF' },
          { proName: 'FOREXCOM:DJI', title: 'Dow Jones 30' },
          { proName: 'AMEX:GLD', title: 'GLD Gold ETF' },
          { proName: 'TVC:GOLD', title: 'Gold Spot' },
          { proName: 'AMEX:SLV', title: 'SLV Silver ETF' },
          { proName: 'TVC:SILVER', title: 'Silver Spot' },
          { proName: 'AMEX:USO', title: 'USO Oil ETF' },
          { proName: 'TVC:USOIL', title: 'WTI Crude Oil' },
          { proName: 'BITSTAMP:BTCUSD', title: 'Bitcoin' },
          { proName: 'BITSTAMP:ETHUSD', title: 'Ethereum' },
          { proName: 'NASDAQ:NVDA', title: 'Nvidia' },
          { proName: 'NASDAQ:AAPL', title: 'Apple' },
          { proName: 'NASDAQ:TSLA', title: 'Tesla' },
        ],
        showSymbolLogo: true,
        isTransparent: true,
        displayMode: 'adaptive',
        colorTheme: theme,
        locale: 'en',
      };

      script.textContent = JSON.stringify(widgetConfig);
      container.current.appendChild(script);
    };

    createWidget(currentTheme);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
          if (nextTheme !== currentTheme) {
            currentTheme = nextTheme;
            createWidget(nextTheme);
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      observer.disconnect();
    };
  }, [visible]);

  return (
    <div
      className="tradingview-widget-container"
      ref={container}
      style={{ marginBottom: 0, lineHeight: 'normal', minHeight: '52px' }}
    />
  );
}
