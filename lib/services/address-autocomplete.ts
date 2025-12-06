/**
 * Address Autocompletion Service
 * Uses Google Places API for address autocompletion
 */

declare global {
  interface Window {
    google?: {
      maps: {
        places: {
          Autocomplete: new (input: HTMLInputElement, options?: any) => {
            addListener: (event: string, callback: (place: any) => void) => void;
            getPlace: () => any;
          };
          PlacesServiceStatus: {
            OK: string;
          };
        };
        event?: {
          removeListener: (listener: any) => void;
        };
      };
    };
  }
}

export interface AddressComponents {
  streetNumber?: string;
  route?: string;
  locality?: string;
  administrativeAreaLevel1?: string;
  administrativeAreaLevel2?: string;
  country?: string;
  postalCode?: string;
}

export interface FormattedAddress {
  formatted: string;
  components: AddressComponents;
  geometry?: {
    lat: number;
    lng: number;
  };
}

/**
 * Initialize Google Places Autocomplete
 */
export function initializeGooglePlaces(
  inputElement: HTMLInputElement,
  onPlaceSelected: (address: FormattedAddress) => void,
  options?: {
    types?: string[];
    componentRestrictions?: { country?: string | string[] };
  }
): () => void {
  if (typeof window === "undefined" || !window.google?.maps?.places) {
    console.warn("Google Places API not loaded");
    return () => {};
  }

  const autocomplete = new window.google.maps.places.Autocomplete(inputElement, {
    types: options?.types || ["address"],
    componentRestrictions: options?.componentRestrictions,
    fields: ["address_components", "formatted_address", "geometry"],
  });

  const listener = autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();

    if (!place.address_components) {
      return;
    }

    const components: AddressComponents = {};
    
    place.address_components.forEach((component: any) => {
      const type = component.types[0];
      
      switch (type) {
        case "street_number":
          components.streetNumber = component.long_name;
          break;
        case "route":
          components.route = component.long_name;
          break;
        case "locality":
          components.locality = component.long_name;
          break;
        case "administrative_area_level_1":
          components.administrativeAreaLevel1 = component.short_name;
          break;
        case "administrative_area_level_2":
          components.administrativeAreaLevel2 = component.long_name;
          break;
        case "country":
          components.country = component.short_name;
          break;
        case "postal_code":
          components.postalCode = component.long_name;
          break;
      }
    });

    const formattedAddress: FormattedAddress = {
      formatted: place.formatted_address || "",
      components,
      geometry: place.geometry?.location
        ? {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          }
        : undefined,
    };

    onPlaceSelected(formattedAddress);
  }) as { remove: () => void } | void;

  // Return cleanup function
  return () => {
    if (listener && typeof (listener as any).remove === "function") {
      (listener as any).remove();
    }
  };
}

/**
 * Load Google Places API script
 */
export function loadGooglePlacesScript(
  apiKey: string,
  libraries: string[] = ["places"]
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.maps?.places) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=${libraries.join(",")}&callback=initGooglePlaces`;
    script.async = true;
    script.defer = true;

    (window as any).initGooglePlaces = () => {
      resolve();
    };

    script.onerror = () => {
      reject(new Error("Failed to load Google Places API"));
    };

    document.head.appendChild(script);
  });
}

/**
 * Parse address components into structured format
 */
export function parseAddressComponents(components: AddressComponents): {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
} {
  return {
    street: [components.streetNumber, components.route]
      .filter(Boolean)
      .join(" "),
    city: components.locality || "",
    state: components.administrativeAreaLevel1 || "",
    zip: components.postalCode || "",
    country: components.country || "",
  };
}

