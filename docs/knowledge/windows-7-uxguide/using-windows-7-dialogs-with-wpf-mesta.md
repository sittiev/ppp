# How to use Windows 7 dialogs with WPF
> Fonte: https://www.mesta-automation.com/using-windows-7-dialogs-with-wpf/
> Capturado em: 2026-10-11 via Lightpanda/Moli.
> Imagens locais em `./images/`
---
[![Mesta Automation](https://www.mesta-automation.com/wp-content/themes/jannah-child/assets/logo_new.png)](https://www.mesta-automation.com/)

[Articles](https://www.mesta-automation.com/) [Topics](https://www.mesta-automation.com/topics/) [Tags](https://www.mesta-automation.com/tags/) [About](https://www.mesta-automation.com/about/) [Contact](https://www.mesta-automation.com/contact/)

Search

[Home](https://www.mesta-automation.com/) / [Articles](https://www.mesta-automation.com/) / [C#](https://www.mesta-automation.com/category/c/)

[C#](https://www.mesta-automation.com/category/c/) [WPF](https://www.mesta-automation.com/category/wpf-3/) [WPF Resources](https://www.mesta-automation.com/category/wpf-3/wpf/)

# How to use Windows 7 dialogs with WPF

![Michele Cattafesta](https://secure.gravatar.com/avatar/0935732d1e8555ac11eeb22f569cb23755d18dda8bbee93ba7a0d2ea7f3e4c47?s=48&d=mm&r=g)

**Michele Cattafesta** Mesta Automation

Published November 5, 2012

Read Time 3 min read

![](./images/mesta-new_messagebox.png)

Wpf is an advanced technology to build responsive user interfaces, but for many tasks (MessageBox, Folder Browser, Progress Dialog) you still have to use the old Windows Forms dialogs.
Windows 7 replaced this old forms with new ones to provide a better User Interface and a better feeling to their users.
But that’s what we want too: a better feeling for our users, especially when we have to display errors or common actions.
To make a visual example, this is the common WPF MessageBox:
[![old messagebox](./images/mesta-old_messagebox.jpg "old_messagebox")](./images/mesta-old_messagebox.jpg)
and this is the Windows 7 messageBox:
[![Windows 7 messagebox](./images/mesta-new_messagebox.png "new_messagebox")](./images/mesta-new_messagebox.png)
As you can see the latest is better, more informative, with an hiperlink that can be used to point to a FAQ html document, where you can add custom buttons and where you can hide the details (the stack trace) inside the detail-dropdown.
Using this MessageBox really add values to the application that you write, in terms of user experience.

Since this MessageBox is not built-in with WPF, you have 3 choices on how to use it:
1- Code it from scratch
2- Call the win32 API from your project, remembering to check if the user is on Windows 7 or on Windows XP.
3- Use an “already ready and well tested” library that calls the Win32 Api, exposes them in a nice way and do the job for you.

## Ookii Dialogs library

This library contains some of the dialogs of Windows 7. You can [download the source code](http://www.ookii.org/software/dialogs/) from his site and embed it in your application.
Some interesting dialogs included in the library are also:

### Folder Browser Dialog:

[![folder browser dialog wpf c](./images/mesta-folderbrowserdialog.png "folderbrowserdialog")](./images/mesta-folderbrowserdialog.png)

### Progress Dialog:

[![progress dialog wpf c](./images/mesta-progressdialog.png "progress dialog")](./images/mesta-progressdialog.png)

## What’s inside the file you download

When you open the rar file that you download you see:
[![](./images/mesta-rarfile.png "rarfile")](./images/mesta-rarfile.png)
So the file contains one library (ookii.dialogs.dll) for Windows Forms and one for WPF.
You can grab the dll file that you need and add it as reference in your project, then start to use it.
Also the author provides the source code of the 2 projects (one project is for Windows Forms and one for WPF) and the examples to use all dialogs.
[![](./images/mesta-solution.png "solution")](./images/mesta-solution.png)

## Examples

In the source folder, if you open the solution with Visual Studio, you will find the 2 examples that the author provide to use the library.
Anyway the code to use those Dialogs is really easy:
To show the MessageBox the code is this:

```
using ( TaskDialog dialog = new TaskDialog() )
{
    dialog.WindowTitle = "Task dialog sample";
    dialog.MainInstruction = "This is an example task dialog.";
    dialog.Content = "Task dialogs are a more flexible type of message box. Among other things, task dialogs support custom buttons, command links, scroll bars, expandable sections, radio buttons, a check box (useful for e.g. \"don't show this again\"), custom icons, and a footer. Some of those things are demonstrated here.";
    dialog.ExpandedInformation = "Ookii.org's Task Dialog doesn't just provide a wrapper for the native Task Dialog API; it is designed to provide a programming interface that is natural to .Net developers.";
    dialog.Footer = "Task Dialogs support footers and can even include hyperlinks.";
    dialog.FooterIcon = TaskDialogIcon.Information;
    dialog.EnableHyperlinks = true;
    TaskDialogButton customButton = new TaskDialogButton("A custom button");
    TaskDialogButton okButton = new TaskDialogButton(ButtonType.Ok);
    TaskDialogButton cancelButton = new TaskDialogButton(ButtonType.Cancel);
    dialog.Buttons.Add(customButton);
    dialog.Buttons.Add(okButton);
    dialog.Buttons.Add(cancelButton);
    dialog.HyperlinkClicked += new EventHandler<HyperlinkClickedEventArgs>(TaskDialog_HyperLinkClicked);
    TaskDialogButton button = dialog.ShowDialog(this);
    if ( button == customButton )
        MessageBox.Show(this, "You clicked the custom button", "Task Dialog Sample");
    else if ( button == okButton )
        MessageBox.Show(this, "You clicked the OK button.", "Task Dialog Sample");
}
```

Original code block in article was rendered as a table in Moli extraction; simplified above to a fenced code block for readability. Refer to original article for exact formatting.

Remember that some Dialogs **must be disposed**, so surround them with a “using” or with a try-catch-finally to dispose them correctly, once closed.

You can [download the source code](http://www.ookii.org/software/dialogs/) from ookii website.

[C#](https://www.mesta-automation.com/tag/c/) [WPF](https://www.mesta-automation.com/tag/wpf-2/) [WPF Controls](https://www.mesta-automation.com/tag/wpf-controls/)

![Michele Cattafesta](https://secure.gravatar.com/avatar/0935732d1e8555ac11eeb22f569cb23755d18dda8bbee93ba7a0d2ea7f3e4c47?s=92&d=mm&r=g)

## Michele Cattafesta

Writing about C#, WPF, PLC communication, HMI software, and the practical edges of industrial automation.

[Follow on LinkedIn](https://it.linkedin.com/pub/michele-cattafesta/37/b81/8a/en)

### Leave a Reply

Your email address will not be published. Required fields are marked *

## Related Articles

[WPF **HMI with C# from Zero to Hero: a guide for desktop apps from the beginning to advanced level**](https://www.mesta-automation.com/hmi-with-c-from-zero-to-hero-a-guide-for-desktop-apps-from-the-beginning-to-advanced-level/) [PLC **How to communicate to an Allen Bradley Plc with C# and LibPlcTag Ethernet/IP library**](https://www.mesta-automation.com/how-to-communicate-to-an-allen-bradley-plc-with-c-and-libplctag-ethernet-ip-library/) [WPF **How to record a video with C# – WPF and AForge**](https://www.mesta-automation.com/how-to-record-a-video-with-c-wpf-and-aforge/)

## Follow Mesta Automation

Get new posts by email when subscriptions are connected, or follow along through RSS and social channels.

[RSS](https://www.mesta-automation.com/feed/) [Facebook](https://www.facebook.com/MestaAutomation/) [LinkedIn](https://it.linkedin.com/pub/michele-cattafesta/37/b81/8a/en) [YouTube](https://www.youtube.com/channel/UCBCuOpIMepAB-IdmDVQqOZw) [GitHub](https://github.com/mesta1/)

© 2026 Mesta Automation.

Nota de arquivamento: thumbnails `*-300x242.png`, `*-300x166.png`, `*-300x187.png`, `*-208x300.png` foram normalizados para os arquivos full locais `./images/mesta-*.png/jpg`. Originais remotos:
- https://www.mesta-automation.com/wp-content/uploads/2012/11/new_messagebox.png
- https://www.mesta-automation.com/wp-content/uploads/2012/11/old_messagebox.jpg
- https://www.mesta-automation.com/wp-content/uploads/2012/11/folderbrowserdialog-300x242.png → full https://www.mesta-automation.com/wp-content/uploads/2012/11/folderbrowserdialog.png
- https://www.mesta-automation.com/wp-content/uploads/2012/11/progressdialog-300x166.png → full https://www.mesta-automation.com/wp-content/uploads/2012/11/progressdialog.png
- https://www.mesta-automation.com/wp-content/uploads/2012/11/rarfile-300x187.png → full https://www.mesta-automation.com/wp-content/uploads/2012/11/rarfile.png
- https://www.mesta-automation.com/wp-content/uploads/2012/11/solution-208x300.png → full https://www.mesta-automation.com/wp-content/uploads/2012/11/solution.png
Logos/avatares/pixel (logo_new.png, gravatar, pixel.wp.com) mantidos remotos e ignorados no download, conforme instrução.
