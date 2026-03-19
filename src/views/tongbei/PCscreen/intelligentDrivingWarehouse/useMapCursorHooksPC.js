import { ref, computed } from "vue";
import { useMapStore } from "@/store/modules/map";
import { storeToRefs } from "pinia";

export function useMapCursorHooksPC() {
  const mapStore = useMapStore();
  const { operateType } = storeToRefs(mapStore);
  
  const isCustomCursor = ref(false);
  const cursorPosition = ref({ x: 0, y: 0 });
  
  const cursorStyle = computed(() => ({
    left: cursorPosition.value.x + 'px',
    top: cursorPosition.value.y + 'px',
    pointerEvents: 'none',
    zIndex: 9999
  }));
  
  const updateCursorPosition = (event) => {
    cursorPosition.value = {
      x: event.clientX,
      y: event.clientY
    };
  };
  
  return {
    isCustomCursor,
    updateCursorPosition,
    cursorStyle,
    operateType
  };
}