using System;
using System.IO;
using System.Speech.Synthesis;
using System.Web.Script.Serialization;
class Speech {
  public class Item { public string id; public string line; }
  static void Main() {
    var rows=new JavaScriptSerializer().Deserialize<Item[]>(File.ReadAllText("work/lines.json"));
    using (var v=new SpeechSynthesizer()) {
      v.SelectVoice("Microsoft Huihui Desktop");
      v.Rate=1;
      foreach(var item in rows) {
        v.SetOutputToWaveFile("work/"+item.id+".wav");
        v.Speak(item.line);
        v.SetOutputToNull();
      }
    }
  }
}
