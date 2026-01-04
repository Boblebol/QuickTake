import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScreenshotOverlay } from '../ScreenshotOverlay';

describe('ScreenshotOverlay', () => {
  const mockOnCapture = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders overlay with screenshot mode by default', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      expect(screen.getByText(/Take a Screenshot/i)).toBeInTheDocument();
    });

    test('renders overlay with recording mode when specified', () => {
      render(
        <ScreenshotOverlay
          mode="recording"
          onCapture={mockOnCapture}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/Record a Video/i)).toBeInTheDocument();
    });

    test('renders canvas element', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas');
      expect(canvas).toBeInTheDocument();
    });

    test('renders instructions with correct shortcuts', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      expect(screen.getByText(/Drag to select region/i)).toBeInTheDocument();
      expect(screen.getByText(/SPACE for full screen/i)).toBeInTheDocument();
      expect(screen.getByText(/ESC to cancel/i)).toBeInTheDocument();
    });

    test('shows capture text for screenshot mode', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      expect(screen.getByText(/ENTER to capture/i)).toBeInTheDocument();
    });

    test('shows record text for recording mode', () => {
      render(
        <ScreenshotOverlay
          mode="recording"
          onCapture={mockOnCapture}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/ENTER to record/i)).toBeInTheDocument();
    });
  });

  describe('Keyboard Shortcuts', () => {
    test('cancels on ESC key', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      fireEvent.keyDown(window, { key: 'Escape' });

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    test('captures full screen on SPACE key', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      fireEvent.keyDown(window, { key: ' ' });

      expect(mockOnCapture).toHaveBeenCalledWith({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      });
    });

    test('does not capture full screen with SPACE if selection exists', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;

      // Simulate selection
      fireEvent.mouseDown(canvas, { clientX: 100, clientY: 100 });
      fireEvent.mouseMove(canvas, { clientX: 200, clientY: 200 });

      // Try to trigger full screen (should not work during selection)
      fireEvent.keyDown(window, { key: ' ' });

      expect(mockOnCapture).not.toHaveBeenCalled();
    });

    test('captures region on ENTER key when region selected', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      // Simulate selection
      fireEvent.mouseDown(canvas, { clientX: rect.left + 100, clientY: rect.top + 100 });
      fireEvent.mouseMove(canvas, { clientX: rect.left + 200, clientY: rect.top + 200 });
      fireEvent.mouseUp(canvas);

      // Trigger capture
      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).toHaveBeenCalledWith(
        expect.objectContaining({
          x: expect.any(Number),
          y: expect.any(Number),
          width: 100,
          height: 100,
        })
      );
    });

    test('does not capture on ENTER if no selection exists', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).not.toHaveBeenCalled();
    });
  });

  describe('Mouse Selection', () => {
    test('starts selection on mouse down', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      fireEvent.mouseDown(canvas, { clientX: rect.left + 50, clientY: rect.top + 50 });

      // Selection state changes internally, we verify by checking if Enter now works
      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).not.toHaveBeenCalled(); // Selection too small (0x0)
    });

    test('updates selection on mouse move', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      fireEvent.mouseDown(canvas, { clientX: rect.left + 100, clientY: rect.top + 100 });
      fireEvent.mouseMove(canvas, { clientX: rect.left + 300, clientY: rect.top + 300 });
      fireEvent.mouseUp(canvas);
      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).toHaveBeenCalledWith(
        expect.objectContaining({
          width: 200,
          height: 200,
        })
      );
    });

    test('ends selection on mouse up', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;

      fireEvent.mouseDown(canvas, { clientX: 100, clientY: 100 });
      fireEvent.mouseUp(canvas);

      // After mouse up, SPACE should work again for full screen
      fireEvent.keyDown(window, { key: ' ' });

      expect(mockOnCapture).toHaveBeenCalledWith({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      });
    });

    test('handles mouse leave as end selection', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;

      fireEvent.mouseDown(canvas, { clientX: 100, clientY: 100 });
      fireEvent.mouseLeave(canvas);

      // After mouse leave, selection should be ended
      fireEvent.keyDown(window, { key: ' ' });

      expect(mockOnCapture).toHaveBeenCalledWith({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      });
    });
  });

  describe('Region Calculations', () => {
    test('calculates correct region dimensions with reversed coordinates', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      // Drag from bottom-right to top-left
      fireEvent.mouseDown(canvas, { clientX: rect.left + 300, clientY: rect.top + 300 });
      fireEvent.mouseMove(canvas, { clientX: rect.left + 100, clientY: rect.top + 100 });
      fireEvent.mouseUp(canvas);
      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).toHaveBeenCalledWith(
        expect.objectContaining({
          x: 100,
          y: 100,
          width: 200,
          height: 200,
        })
      );
    });

    test('rejects regions with zero dimensions', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      // Select with no movement (0x0 region)
      fireEvent.mouseDown(canvas, { clientX: rect.left + 100, clientY: rect.top + 100 });
      fireEvent.mouseUp(canvas);

      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).not.toHaveBeenCalled();
    });

    test('handles selection at origin (0,0)', () => {
      const { container } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      const canvas = container.querySelector('canvas') as HTMLCanvasElement;
      const rect = canvas.getBoundingClientRect();

      fireEvent.mouseDown(canvas, { clientX: rect.left, clientY: rect.top });
      fireEvent.mouseMove(canvas, { clientX: rect.left + 100, clientY: rect.top + 100 });
      fireEvent.mouseUp(canvas);
      fireEvent.keyDown(window, { key: 'Enter' });

      expect(mockOnCapture).toHaveBeenCalledWith(
        expect.objectContaining({
          x: 0,
          y: 0,
          width: 100,
          height: 100,
        })
      );
    });
  });

  describe('Mode-Specific Behavior', () => {
    test('uses different title for screenshot vs recording', () => {
      const { rerender } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      expect(screen.getByText(/Take a Screenshot/i)).toBeInTheDocument();

      rerender(
        <ScreenshotOverlay
          mode="recording"
          onCapture={mockOnCapture}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/Record a Video/i)).toBeInTheDocument();
    });

    test('screenshot mode shows "capture" in instructions', () => {
      render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      expect(screen.getByText(/ENTER to capture/i)).toBeInTheDocument();
      expect(screen.queryByText(/ENTER to record/i)).not.toBeInTheDocument();
    });

    test('recording mode shows "record" in instructions', () => {
      render(
        <ScreenshotOverlay
          mode="recording"
          onCapture={mockOnCapture}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/ENTER to record/i)).toBeInTheDocument();
      expect(screen.queryByText(/ENTER to capture/i)).not.toBeInTheDocument();
    });
  });

  describe('Event Listener Cleanup', () => {
    test('removes keydown listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      const { unmount } = render(
        <ScreenshotOverlay onCapture={mockOnCapture} onCancel={mockOnCancel} />
      );

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

      removeEventListenerSpy.mockRestore();
    });
  });
});
