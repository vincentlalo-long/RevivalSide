using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;

namespace CounterSideLauncher;

public partial class MainWindow : Window
{
    private const string ServerDir = @"D:\Game\CounterSide\Server\RevivalSide";
    private const string ServerBat = @"D:\Game\CounterSide\Server\RevivalSide\start-server.bat";
    private const string GameDir = @"D:\Game\CounterSide\Game\CounterSide";
    private const string GameExe = @"D:\Game\CounterSide\Game\CounterSide\CounterSide.exe";
    private const string MovieDir = @"D:\Game\CounterSide\Game\CounterSide\Data\StreamingAssets\ASSET_RAW\Movie";
    private const int ServerPort = 22000;

    private readonly List<string> _videoPlaylist = new();
    private int _currentVideoIndex = 0;
    private bool _isServerReady = false;
    private bool _startedServerMyself = false;
    private Process? _serverProcess = null;

    private bool _isFullscreen = false;
    private Rect _normalBounds = new(100, 100, 1050, 620);

    public MainWindow()
    {
        InitializeComponent();
        InitPlaylist();
        PlayCurrentVideo();
        _ = EnsureServerRunningAsync();
    }

    private void InitPlaylist()
    {
        string[] priorityMovies = {
            "EP1_Movie_GBL.mp4",
            "OMEN_INTRO_GBL.mp4",
            "SUMMER_VACANCE_MV_ENG.mp4",
            "AWAKEN_HILDE_PR_PV.mp4",
            "AWAKEN_CLOUD_PV.mp4",
            "EP10_ENDING_GBL.mp4"
        };

        foreach (var name in priorityMovies)
        {
            var path = Path.Combine(MovieDir, name);
            if (File.Exists(path))
            {
                _videoPlaylist.Add(path);
            }
        }

        if (_videoPlaylist.Count == 0 && Directory.Exists(MovieDir))
        {
            foreach (var file in Directory.GetFiles(MovieDir, "*.mp4"))
            {
                _videoPlaylist.Add(file);
            }
        }
    }

    private void PlayCurrentVideo()
    {
        if (_videoPlaylist.Count == 0) return;

        var videoPath = _videoPlaylist[_currentVideoIndex];
        VideoPlayer.Source = new Uri(videoPath, UriKind.Absolute);
        VideoPlayer.Play();
    }

    private void VideoPlayer_MediaEnded(object sender, RoutedEventArgs e)
    {
        // Tự động lặp lại video
        VideoPlayer.Position = TimeSpan.Zero;
        VideoPlayer.Play();
    }

    private void BtnNextVideo_Click(object sender, RoutedEventArgs e)
    {
        if (_videoPlaylist.Count <= 1) return;

        _currentVideoIndex = (_currentVideoIndex + 1) % _videoPlaylist.Count;
        PlayCurrentVideo();
    }

    private void BtnMute_Click(object sender, RoutedEventArgs e)
    {
        VideoPlayer.IsMuted = !VideoPlayer.IsMuted;
        BtnMute.Content = VideoPlayer.IsMuted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
    }

    private void BtnFullscreen_Click(object sender, RoutedEventArgs e)
    {
        ToggleFullscreen();
    }

    private void VideoPlayer_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            ToggleFullscreen();
        }
    }

    private void ToggleFullscreen()
    {
        _isFullscreen = !_isFullscreen;
        if (_isFullscreen)
        {
            _normalBounds = new Rect(Left, Top, Width, Height);
            WindowStyle = WindowStyle.None;
            ResizeMode = ResizeMode.NoResize;
            WindowState = WindowState.Maximized;
            BtnFullscreen.Content = "🗗 Thu nhỏ (F11)";
            BtnTopFullscreen.Content = "🗗";
        }
        else
        {
            WindowState = WindowState.Normal;
            WindowStyle = WindowStyle.None;
            ResizeMode = ResizeMode.CanMinimize;
            Left = _normalBounds.Left;
            Top = _normalBounds.Top;
            Width = _normalBounds.Width;
            Height = _normalBounds.Height;
            BtnFullscreen.Content = "⛶ Toàn màn hình (F11)";
            BtnTopFullscreen.Content = "⛶";
        }
    }

    protected override void OnKeyDown(KeyEventArgs e)
    {
        if (e.Key == Key.F11)
        {
            ToggleFullscreen();
            e.Handled = true;
        }
        else if (e.Key == Key.Escape && _isFullscreen)
        {
            ToggleFullscreen();
            e.Handled = true;
        }
        base.OnKeyDown(e);
    }

    private void Window_MouseDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ChangedButton == MouseButton.Left && !_isFullscreen)
        {
            DragMove();
        }
    }

    private void BtnMinimize_Click(object sender, RoutedEventArgs e)
    {
        WindowState = WindowState.Minimized;
    }

    private void BtnClose_Click(object sender, RoutedEventArgs e)
    {
        Close();
    }

    private async Task EnsureServerRunningAsync()
    {
        if (IsServerPortOpen(ServerPort))
        {
            _isServerReady = true;
            UpdateServerStatusUI(true);
            return;
        }

        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = ServerBat,
                WorkingDirectory = ServerDir,
                UseShellExecute = true,
                WindowStyle = ProcessWindowStyle.Minimized
            };
            _serverProcess = Process.Start(psi);
            _startedServerMyself = true;
        }
        catch { }

        for (int i = 0; i < 60; i++)
        {
            await Task.Delay(500);
            if (IsServerPortOpen(ServerPort))
            {
                _isServerReady = true;
                UpdateServerStatusUI(true);
                return;
            }
        }
    }

    private void UpdateServerStatusUI(bool ready)
    {
        Dispatcher.Invoke(() =>
        {
            if (ready)
            {
                ServerStatusLed.Fill = new SolidColorBrush(Color.FromRgb(0, 230, 118));
                TxtServerStatus.Text = "Server: Sẵn sàng (Port 22000)";
                if (BtnStartGame.Content.ToString() == "ĐANG ĐỢI SERVER...")
                {
                    LaunchGameAndWatch();
                }
            }
            else
            {
                ServerStatusLed.Fill = new SolidColorBrush(Color.FromRgb(255, 170, 0));
                TxtServerStatus.Text = "Server: Đang kết nối...";
            }
        });
    }

    private async void BtnStartGame_Click(object sender, RoutedEventArgs e)
    {
        if (!_isServerReady)
        {
            BtnStartGame.Content = "ĐANG ĐỢI SERVER...";
            BtnStartGame.IsEnabled = false;

            for (int i = 0; i < 30; i++)
            {
                if (_isServerReady) break;
                await Task.Delay(500);
            }
        }

        LaunchGameAndWatch();
    }

    private void LaunchGameAndWatch()
    {
        try
        {
            VideoPlayer.Stop();
        }
        catch { }

        if (!File.Exists(GameExe))
        {
            MessageBox.Show($"Không tìm thấy file game: {GameExe}", "Lỗi", MessageBoxButton.OK, MessageBoxImage.Error);
            return;
        }

        try
        {
            var gamePsi = new ProcessStartInfo
            {
                FileName = GameExe,
                WorkingDirectory = GameDir,
                UseShellExecute = true
            };

            var gameProcess = Process.Start(gamePsi);
            Hide();

            if (gameProcess != null)
            {
                Task.Run(() =>
                {
                    gameProcess.WaitForExit();

                    if (_startedServerMyself)
                    {
                        try
                        {
                            foreach (var p in Process.GetProcessesByName("node"))
                            {
                                try { p.Kill(); } catch { }
                            }
                            if (_serverProcess != null && !_serverProcess.HasExited)
                            {
                                _serverProcess.Kill();
                            }
                        }
                        catch { }
                    }

                    Dispatcher.Invoke(Close);
                });
            }
            else
            {
                Close();
            }
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Không thể mở game: {ex.Message}", "Lỗi", MessageBoxButton.OK, MessageBoxImage.Error);
            Show();
        }
    }

    private static bool IsServerPortOpen(int port)
    {
        try
        {
            using var client = new TcpClient();
            var result = client.BeginConnect("127.0.0.1", port, null, null);
            bool success = result.AsyncWaitHandle.WaitOne(300);
            if (success && client.Connected)
            {
                client.EndConnect(result);
                return true;
            }
        }
        catch { }
        return false;
    }
}
