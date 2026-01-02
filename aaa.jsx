
     const wrapperRef = useRef(null);

  // diagnostics
  const { hoverTester } = useChartDiagnostics(
    config.library,
    wrapperRef,
    data,
    config
  );

  onMouseMove={() => {
              hoverTester.measureOnce();
            }}


             onAnimationEnd={() => {
                const handler =
                  window.__chartAnimationEndHandlers?.[config.library];
                handler && handler();
              }}
}