# Window Frames
> Fonte: https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames
> Capturado em: 2026-10-11 via Lightpanda/Moli. Guia Windows 7.
> Imagens locais em `./images/`
---
Table of contents     Exit editor mode
Ask Learn    Ask Learn

# Window Frames
Summarize this article for me

## In this article
1. [Design concepts](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#design-concepts)
2. [Guidelines](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#guidelines)

Note

This design guide was created for Windows 7 and has not been updated for newer versions of Windows. Much of the guidance still applies in principle, but the presentation and examples do not reflect our [current design guidance](https://learn.microsoft.com/en-us/windows/uwp/design/).

Most programs should use standard window frames. Immersive applications can have a full screen mode that hides the window frame. Consider using glass strategically for a simpler, lighter, more cohesive look.

With a window frame, users can manipulate a window and view the title and icon to identify its contents.

![screen shot of window frame around notepad window ](./images/win-window-frames-image1.png)

A typical window frame.

**Note:** Guidelines related to [window management](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-mgt) and [branding](https://learn.microsoft.com/en-us/windows/win32/uxguide/exper-branding) are presented in separate articles.
[Section titled: Design concepts](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#design-concepts)

## Design concepts
[Section titled: Glass window frames](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#glass-window-frames)

### Glass window frames

The glass window frames are a striking new aspect of the Microsoft Windows aesthetic, aiming to be both attractive and lightweight. These translucent frames give windows an open, less intrusive appearance, helping users focus on content and functionality rather than the interface surrounding it.

![screen shot of glass frame around calculator ](./images/win-window-frames-image2.png)

Glass window frames.

You can use glass strategically in small regions within a window that touch the window frame. Such regions appear to be part of the window frame, even though technically they are part of the window's client area.

![screen shot of window with translucent edge ](./images/win-window-frames-image3.png)

In this example, glass is used in the client area to make it look like part of the frame.
[Section titled: Hidden frames](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#hidden-frames)

### Hidden frames

Sometimes the best window frame is no frame at all. This is often the case for the [primary window](https://learn.microsoft.com/en-us/windows/win32/uxguide/glossary) of immersive [full screen](https://learn.microsoft.com/en-us/windows/win32/uxguide/glossary) applications that aren't used in conjunction with other programs, such as media players, games, and kiosk applications.

Content viewers often benefit from having the option to show content full screen. Examples include Windows Internet Explorer , Windows Live Photo Gallery, Windows Movie Maker HD, Microsoft PowerPoint, and Microsoft Word.

![screen shot of media player in full\-screen view ](./images/win-window-frames-image4.png)

In this example, Windows Media Player can display its content full screen.
[Section titled: Custom frames](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#custom-frames)

### Custom frames

Most Windows applications should use the standard window frames. However, for immersive, full screen, stand\-alone applications like games and kiosk applications, it may be appropriate to use custom frames for any windows that aren't shown full screen. The motivation to use custom frames should be to give the overall experience a unique feel, not just for [branding](https://learn.microsoft.com/en-us/windows/win32/uxguide/exper-branding).

![illustration of scrambled picture puzzle and frame ](./images/win-window-frames-image5.png)

Custom frames are appropriate for immersive, full screen, stand\-alone applications such as games.
[Section titled: Guidelines](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#guidelines)

## Guidelines
[Section titled: Window frames](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#window-frames-1)

### Window frames
-

Use standard window frames.
  - **Exception:** To give immersive full screen, stand\-alone applications a unique feel:
    -

Consider hiding the window frame of the [primary window](https://learn.microsoft.com/en-us/windows/win32/uxguide/glossary).
    -

Consider using custom frames for [secondary window](https://learn.microsoft.com/en-us/windows/win32/uxguide/glossary).
    -

If a custom frame is appropriate, choose a design that is lightweight and doesn't draw too much attention to itself.

**Incorrect:**

![screen shot of distracting frame ](./images/win-window-frames-image6.png)

In this example, the custom frame draws too much attention to itself.
-

Don't add controls to a window frame. Put the controls within the window instead.

**Incorrect:**

![screen shot of control in window frame ](./images/win-window-frames-image7.png)

**Correct:**

![screen shot of control in client area ](./images/win-window-frames-image8.png)

In the correct example, the control is within the client area instead of the window frame.
[Section titled: Full screen mode](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#full-screen-mode)

### Full screen mode
-

For programs that have an optional full screen mode, to enable full screen mode:
  -

Have a modal full screen command in the menu bar or toolbar. When the user clicks the command, show the command in its selected state.

![screen shot of window with full screen menu item ](./images/win-window-frames-image9.png)

This example shows the full screen command along with its standard shortcut key.
-

Use F11 for the full screen shortcut key.
-

If there is a toolbar and full screen mode is commonly used, also have a graphic toolbar button with a Full screen tooltip.

![screen shot of full screen and revert buttons ](./images/win-window-frames-image10.png)

Examples of full screen toolbar buttons.
-

To revert back from full screen mode:
  - Have a modal full screen command in the menu bar or toolbar. When the user clicks the command, show the command in its cleared state.
  - Use F11 for the full screen shortcut key. If not already assigned, Esc can also be used for this purpose.
[Section titled: Glass](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames#glass)

### Glass

Standard window frames use glass automatically in Windows, but you can also use glass in regions that touch the window frame.
- **Consider using glass strategically in small regions touching the window frame without text.** Doing so can give a program a simpler, lighter, more cohesive look by making the region appear to be part of the frame.
- ![screen shot of window with translucent edge ](./images/win-window-frames-image3.png)
- In this example, glass focuses the user's attention on the content instead of the controls.
- **Don't use glass in situations where a plain window background would be more attractive or easier to use.**

**Correct:**

![screen shot of window with four graphics and label ](./images/win-window-frames-image11.png)

In this example, glass is used to give the Alt\+Tab window a lightweight appearance. Glass works for this window because it consists of graphics and a single, strong text label.

**Incorrect:**

![screen shot of window with twelve graphics ](./images/win-window-frames-image12.png)

In this incorrect example, the use of glass is distracting. A plain window background would be a better choice.

---

## Feedback

Was this page helpful?
Yes    No
---
-   Last updated on 08/09/2021
