using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using System.Net;
using System.Text.Json;

public class MailQueue(Storage store,IConfiguration config,ILogger<MailQueue> log) : BackgroundService
{
    static readonly SemaphoreSlim signal = new(0,1);
    public static void Wake() { lock(signal) if(signal.CurrentCount==0)signal.Release(); }

    protected override async Task ExecuteAsync(CancellationToken token)
    {
        while(!token.IsCancellationRequested)
        {
            if(!string.IsNullOrEmpty(config["Mail:Password"]))
            {
                try { await Process(token); }
                catch(Exception e) when (!token.IsCancellationRequested) { log.LogWarning("Mail queue unavailable: {Type}",e.GetType().Name); }
            }
            await signal.WaitAsync(TimeSpan.FromMinutes(1),token);
        }
    }

    async Task Process(CancellationToken token)
    {
        using var db=store.Open("inquiries");
        using var cmd=db.CreateCommand();
        cmd.CommandText="SELECT id,data,sent FROM inquiries WHERE confirmed=0 ORDER BY id LIMIT 30";
        var pending=new List<(long Id,string[] Data,bool Sent)>();
        using(var reader=cmd.ExecuteReader())
            while(reader.Read())pending.Add((reader.GetInt64(0),JsonSerializer.Deserialize<string[]>(reader.GetString(1))!,reader.GetBoolean(2)));
        foreach(var item in pending)
        {
            foreach(bool ack in new[]{false,true})
            {
                if(!ack && item.Sent)continue;
                try { await Send(item.Id,item.Data,ack,token); }
                catch(Exception e) when (!token.IsCancellationRequested) {
                    log.LogWarning("Mail for inquiry {Id} pending: {Type}",item.Id,e.GetType().Name);
                    break;
                }
                using var update=db.CreateCommand();
                update.CommandText=ack?"UPDATE inquiries SET confirmed=1 WHERE id=$id":"UPDATE inquiries SET sent=1 WHERE id=$id";
                update.Parameters.AddWithValue("$id",item.Id);
                update.ExecuteNonQuery();
            }
        }
    }

    async Task Send(long id,string[] data,bool ack,CancellationToken token)
    {
        var owner = config["Mail:Owner"]!;
        var user = config["Mail:User"]??owner;
        var message=new MimeMessage();
        message.From.Add(new MailboxAddress("ZenvioraSolutions",config["Mail:From"]??user));
        message.To.Add(MailboxAddress.Parse(ack?data[2]:owner));
        message.ReplyTo.Add(MailboxAddress.Parse(ack?owner:data[2]));
        message.Subject=(ack?"Your inquiry was received":"New inquiry • "+data[3])+$" #{id} | ZenvioraSolutions";
        string E(string value)=>WebUtility.HtmlEncode(value).Replace("\n","<br>");
        string[] labels=["Name","WhatsApp","Email","Service","Message"];
        var rows=string.Concat((ack?new[]{3}:new[]{0,2,1,3,4}).Select(i=>$"<tr><td style='padding:14px;border-bottom:1px solid #eaded1;overflow-wrap:anywhere'><b style='color:#845731;font-size:13px'>{labels[i]}</b><br>{E(data[i]==""?"Not provided":data[i])}</td></tr>"));
        var intro=ack?$"Hi {E(data[0])}, We’ve received your message about {E(data[3])}. We’ll review it and follow up by email.":"A visitor submitted the contact form on your website.";
        var title=ack?"Thanks for reaching out!":"New project inquiry";
        var target=E(ack?owner:data[2]);
        var body = new BodyBuilder { TextBody=ack?"Thank you. ZenvioraSolutions received your inquiry.":string.Join("\n",data),
            HtmlBody=$"""
<!doctype html><meta charset="utf-8"><body style="background:#f6efe6;padding:5%;font:16px/1.6 Arial;color:#302119">
<div style="max-width:580px;background:#fff;margin:auto;border-radius:18px;overflow:hidden">
<div style="padding:24px 30px;background:#28190f;color:white"><b style="background:#a67c52;padding:10px;border-radius:8px">ZS</b>　ZenvioraSolutions</div>
<div style="padding:30px"><small style="color:#935c34">INQUIRY #{id}</small><h2>{title}</h2>{intro}
<table width="100%" style="margin:22px 0;background:#fcf8f2;border-collapse:collapse">{rows}</table>
<a style="background:#895630;color:white;padding:12px 20px;text-decoration:none;display:inline-block;border-radius:9px" href="mailto:{target}">Reply by email →</a>
<p style="font-size:13px;color:#705840">ZenvioraSolutions · Software Development Agency</p></div></div></body>
"""
        };
        message.Body=body.ToMessageBody();
        using var smtp=new SmtpClient();
        var port=config.GetValue("Mail:Port",465);
        await smtp.ConnectAsync(config["Mail:Host"]??"smtp.gmail.com",port,port==465?SecureSocketOptions.SslOnConnect:SecureSocketOptions.StartTls,token);
        await smtp.AuthenticateAsync(user,config["Mail:Password"]!,token);
        await smtp.SendAsync(message,token);
        await smtp.DisconnectAsync(true,token);
    }
}
