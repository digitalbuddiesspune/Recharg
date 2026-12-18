let cachedAudio = null;

export function playBharatConnectMogo() {
  try {
    if (!cachedAudio) {
      cachedAudio = new Audio("/audio/bharat-connect-mogo.wav");
      cachedAudio.preload = "auto";
    }
    cachedAudio.currentTime = 0;
    const p = cachedAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  } catch {
    // Ignore autoplay or unsupported audio errors cleanly
  }
}

export function BMnemonic({ variant = "primary", className = "h-5 w-auto" }) {
  return (
    <img
      src={variant === "reverse" ? "/brand/b-mnemonic-reverse.svg" : "/brand/b-mnemonic.svg"}
      alt="Bharat Connect"
      className={`inline-block object-contain shrink-0 ${className}`}
    />
  );
}

export function BharatConnectLogo({ variant = "primary", className = "h-8 w-auto" }) {
  return (
    <img
      src={
        variant === "reverse"
          ? "/brand/bharat-connect-reverse.svg"
          : "/brand/bharat-connect-primary.svg"
      }
      alt="Bharat Connect"
      className={`inline-block object-contain shrink-0 ${className}`}
    />
  );
}

export function BAssuredLogo({ variant = "primary", className = "h-16 w-auto" }) {
  return (
    <img
      src={variant === "reverse" ? "/brand/b-assured-reverse.svg" : "/brand/b-assured.svg"}
      alt="B Assured"
      className={`inline-block object-contain shrink-0 ${className}`}
    />
  );
}
