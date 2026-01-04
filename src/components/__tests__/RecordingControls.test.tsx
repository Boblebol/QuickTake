import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { RecordingControls } from '../RecordingControls';

describe('RecordingControls', () => {
  const mockOnStop = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders recording indicator when recording', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    const indicator = screen.getByText('Recording...');
    expect(indicator).toBeInTheDocument();
  });

  test('displays zero duration initially', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    const timer = screen.getByText('00:00');
    expect(timer).toBeInTheDocument();
  });

  test('increments timer after 1 second', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    expect(screen.getByText('00:00')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.getByText('00:01')).toBeInTheDocument();
  });

  test('formats duration correctly in MM:SS format', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    act(() => {
      jest.advanceTimersByTime(65 * 1000); // 65 seconds
    });

    expect(screen.getByText('01:05')).toBeInTheDocument();
  });

  test('continues incrementing timer', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText('00:01')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText('00:02')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(58 * 1000);
    });
    expect(screen.getByText('01:00')).toBeInTheDocument();
  });

  test('calls onStop when stop button is clicked', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    const stopButton = screen.getByRole('button');
    fireEvent.click(stopButton);

    expect(mockOnStop).toHaveBeenCalledTimes(1);
  });

  test('renders red pulsing indicator dot', () => {
    const { container } = render(<RecordingControls onStop={mockOnStop} />);

    const indicator = container.querySelector('.recording-indicator');
    expect(indicator).toBeInTheDocument();
  });

  test('renders indicator with dot and text', () => {
    const { container } = render(<RecordingControls onStop={mockOnStop} />);

    const dot = container.querySelector('.recording-dot');
    expect(dot).toBeInTheDocument();
    expect(screen.getByText('Recording...')).toBeInTheDocument();
  });

  test('renders stop button with correct class and text', () => {
    const { container } = render(<RecordingControls onStop={mockOnStop} />);

    const button = container.querySelector('.stop-button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Stop Recording');
  });

  test('container has recording-controls class', () => {
    const { container } = render(<RecordingControls onStop={mockOnStop} />);

    const recordingControls = container.querySelector('.recording-controls');
    expect(recordingControls).toBeInTheDocument();
  });

  test('timer has correct class', () => {
    const { container } = render(<RecordingControls onStop={mockOnStop} />);

    const timer = container.querySelector('.recording-timer');
    expect(timer).toBeInTheDocument();
    expect(timer).toHaveTextContent('00:00');
  });

  test('stop button remains clickable during recording', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    act(() => {
      jest.advanceTimersByTime(5 * 1000);
    });

    const stopButton = screen.getByRole('button');
    fireEvent.click(stopButton);

    expect(mockOnStop).toHaveBeenCalledTimes(1);
  });

  test('handles large duration values', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    act(() => {
      // 10 hours = 36000 seconds = 600 minutes
      jest.advanceTimersByTime(36000 * 1000);
    });

    expect(screen.getByText('600:00')).toBeInTheDocument();
  });

  test('cleans up interval on unmount', () => {
    const clearIntervalSpy = jest.spyOn(window, 'clearInterval');
    const { unmount } = render(<RecordingControls onStop={mockOnStop} />);

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });

  test('button is interactive and accessible', () => {
    render(<RecordingControls onStop={mockOnStop} />);

    const button = screen.getByRole('button');
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(mockOnStop).toHaveBeenCalledTimes(1);
  });
});
