import { MORE_BANKS } from './speaking.more'
export interface PhraseGroup {
  title: string
  phrases: [string, string][]
}

export interface PhraseBank {
  id: string
  title: string
  intro: string
  groups: PhraseGroup[]
}

// Common, natural phrases cross-checked against British Council and BBC Learning English
// material; written here in our own words with a Turkish equivalent.
const BASE_BANKS: PhraseBank[] = [
  {
    id: 'small-talk',
    title: 'Small talk',
    intro:
      'Short friendly talk before meetings, at the coffee machine, at events. Keep it light: weather, weekend, travel, work in general. Ask an open question, then add something about yourself.',
    groups: [
      {
        title: 'Opening',
        phrases: [
          ['How’s it going?', 'Nasıl gidiyor?'],
          ['How have you been?', 'Nasılsın, ne var ne yok? (bir süredir görmediğinde)'],
          ['Nice to finally meet you in person.', 'Sonunda yüz yüze tanışmak güzel.'],
          ['Busy week?', 'Yoğun bir hafta mı?'],
          ['Did you have a good weekend?', 'Hafta sonun iyi geçti mi?'],
          ['Lovely weather today, isn’t it?', 'Bugün hava çok güzel, değil mi?'],
        ],
      },
      {
        title: 'Keeping it going',
        phrases: [
          ['What are you working on at the moment?', 'Şu sıralar ne üzerinde çalışıyorsun?'],
          ['Where are you based?', 'Nerede yaşıyorsun / hangi ofistesin?'],
          ['How was your trip?', 'Yolculuğun nasıldı?'],
          ['Really? Tell me more.', 'Gerçekten mi? Biraz daha anlat.'],
          ['That sounds great.', 'Harika görünüyor / kulağa harika geliyor.'],
          ['I’m really into hiking.', 'Yürüyüşe çok meraklıyım.'],
          ['Same here.', 'Bende de öyle.'],
          ['Oh, I know what you mean.', 'Ne demek istediğini anlıyorum.'],
        ],
      },
      {
        title: 'Closing',
        phrases: [
          ['Anyway, I should get back to it.', 'Neyse, işime döneyim.'],
          ['It was great catching up.', 'Hasret gidermek / sohbet etmek güzeldi.'],
          ['Let’s grab a coffee sometime.', 'Bir ara kahve içelim.'],
          ['Have a good one!', 'İyi günler / iyi akşamlar!'],
        ],
      },
    ],
  },
  {
    id: 'meetings',
    title: 'Business meetings',
    intro:
      'The ten moves of every meeting: open, agenda, opinion, agree, disagree politely, interrupt, clarify, summarise, actions, close. Polite English is indirect: use could, would, I think, I’m not sure.',
    groups: [
      {
        title: 'Opening and agenda',
        phrases: [
          ['Shall we get started?', 'Başlayalım mı?'],
          ['Thanks for joining, everyone.', 'Katıldığınız için herkese teşekkürler.'],
          ['We have three items on the agenda today.', 'Bugün gündemde üç madde var.'],
          ['First on the agenda is the release plan.', 'Gündemdeki ilk konu yayın planı.'],
          ['The goal of this meeting is to agree on the scope.', 'Bu toplantının amacı kapsam üzerinde anlaşmak.'],
        ],
      },
      {
        title: 'Opinions',
        phrases: [
          ['In my view, we should wait until Monday.', 'Bence pazartesiye kadar beklemeliyiz.'],
          ['I’d say it’s a bit too risky.', 'Bana kalırsa biraz fazla riskli.'],
          ['As far as I can see, the data supports this.', 'Gördüğüm kadarıyla veriler bunu destekliyor.'],
          ['What do you think, Ayşe?', 'Sen ne düşünüyorsun Ayşe?'],
        ],
      },
      {
        title: 'Agreeing and disagreeing politely',
        phrases: [
          ['That makes sense.', 'Mantıklı.'],
          ['I couldn’t agree more.', 'Kesinlikle katılıyorum.'],
          [
            'I see your point, but I’m not sure it will scale.',
            'Ne demek istediğini anlıyorum ama ölçekleneceğinden emin değilim.',
          ],
          ['I’m afraid I see it a bit differently.', 'Korkarım ben biraz farklı görüyorum.'],
          ['That’s a fair point. Have we considered the cost?', 'Haklı bir nokta. Maliyeti düşündük mü?'],
        ],
      },
      {
        title: 'Interrupting and clarifying',
        phrases: [
          [
            'Sorry to jump in, but can I add something?',
            'Araya girdiğim için kusura bakmayın, bir şey ekleyebilir miyim?',
          ],
          ['Could you clarify what you mean by “done”?', '“Bitti” derken ne demek istediğini açar mısın?'],
          ['Do you mean the staging server?', 'Staging sunucusunu mu kastediyorsun?'],
          ['Let me make sure I’ve got this right.', 'Doğru anladığımdan emin olayım.'],
          ['Sorry, could you say that again?', 'Pardon, tekrar söyler misin?'],
        ],
      },
      {
        title: 'Summarising, actions, closing',
        phrases: [
          ['So, to sum up, we ship on Thursday.', 'Özetle, perşembe yayına alıyoruz.'],
          ['Who can take this on?', 'Bunu kim üstlenebilir?'],
          ['Can you send that over by Friday?', 'Onu cumaya kadar gönderebilir misin?'],
          ['Let’s park that for now.', 'Onu şimdilik bir kenara koyalım.'],
          ['Let’s take that offline.', 'Onu toplantı dışında konuşalım.'],
          ['I’ll send a summary after the meeting.', 'Toplantıdan sonra bir özet göndereceğim.'],
          ['I think that’s everything. Thanks, everyone.', 'Sanırım hepsi bu. Herkese teşekkürler.'],
        ],
      },
    ],
  },
  {
    id: 'standup',
    title: 'Standups and status updates',
    intro:
      'Yesterday, today, blockers. Use the past simple for what you finished, the present continuous for what you are doing, and will or going to for plans.',
    groups: [
      {
        title: 'Progress',
        phrases: [
          ['Yesterday I finished the login flow.', 'Dün giriş akışını bitirdim.'],
          ['Today I’m working on the API tests.', 'Bugün API testleri üzerinde çalışıyorum.'],
          ['The PR is ready for review.', 'PR incelemeye hazır.'],
          ['We shipped it to production this morning.', 'Bu sabah canlıya aldık.'],
          ['We’re on track for the release.', 'Yayın için planladığımız gibi gidiyoruz.'],
          ['I should be done by Wednesday.', 'Çarşambaya kadar bitirmiş olmam lazım.'],
        ],
      },
      {
        title: 'Problems and help',
        phrases: [
          ['I’m blocked on the design review.', 'Tasarım incelemesini bekliyorum, takıldım.'],
          ['I’m waiting for access to the staging environment.', 'Staging ortamına erişim bekliyorum.'],
          ['It’s taking longer than expected.', 'Beklenenden uzun sürüyor.'],
          ['I found a bug in the payment flow.', 'Ödeme akışında bir hata buldum.'],
          ['I need a second pair of eyes on this.', 'Buna bir de başkasının bakmasına ihtiyacım var.'],
          ['Could someone pair with me on this?', 'Biri bunda benimle birlikte çalışabilir mi?'],
          ['No blockers on my side.', 'Benim tarafımda engel yok.'],
        ],
      },
    ],
  },
  {
    id: 'presentations',
    title: 'Presentations and demos',
    intro: 'Signpost every step so people know where they are: introduce, move on, highlight, wrap up, take questions.',
    groups: [
      {
        title: 'Structure',
        phrases: [
          ['Today I’ll walk you through the new dashboard.', 'Bugün size yeni paneli adım adım göstereceğim.'],
          ['Let me start with some background.', 'Biraz arka planla başlayayım.'],
          ['Moving on to the next point…', 'Bir sonraki noktaya geçersek…'],
          ['As you can see on this slide…', 'Bu slaytta gördüğünüz gibi…'],
          ['I’d like to highlight three things.', 'Üç şeyin altını çizmek istiyorum.'],
          ['The key takeaway is…', 'Akılda kalması gereken asıl nokta…'],
          ['To wrap up…', 'Toparlarsak…'],
        ],
      },
      {
        title: 'Questions',
        phrases: [
          ['Does that make sense so far?', 'Buraya kadar anlaşılır mı?'],
          ['I’ll cover that in a moment.', 'Ona birazdan değineceğim.'],
          ['That’s a great question.', 'Çok güzel bir soru.'],
          [
            'I don’t have the numbers with me, but I’ll follow up.',
            'Rakamlar yanımda değil ama sonra dönüş yapacağım.',
          ],
          ['I’m happy to take questions.', 'Sorularınızı memnuniyetle alırım.'],
        ],
      },
    ],
  },
  {
    id: 'calls',
    title: 'Video calls',
    intro: 'The phrases you need when the technology gets in the way.',
    groups: [
      {
        title: 'Audio, video and screen',
        phrases: [
          ['Can you hear me OK?', 'Beni iyi duyabiliyor musun?'],
          ['You’re on mute.', 'Mikrofonun kapalı.'],
          ['Sorry, I was on mute.', 'Pardon, mikrofonum kapalıydı.'],
          ['Your audio is cutting out.', 'Sesin gidip geliyor.'],
          ['We lost you for a second there.', 'Bir saniyeliğine seni kaybettik.'],
          ['Could you share your screen?', 'Ekranını paylaşabilir misin?'],
          ['Can everyone see my screen?', 'Herkes ekranımı görebiliyor mu?'],
          ['I’ll drop the link in the chat.', 'Linki sohbete atıyorum.'],
          ['Sorry, I have to drop off at the top of the hour.', 'Kusura bakmayın, saat başında ayrılmam gerekiyor.'],
        ],
      },
    ],
  },
  {
    id: 'negotiation',
    title: 'Negotiation and pushing back',
    intro: 'Say no without saying no: condition, alternative, time to think.',
    groups: [
      {
        title: 'Moves',
        phrases: [
          ['What would it take to make this work?', 'Bunun olması için ne gerekir?'],
          [
            'If you can move the deadline, we can add the feature.',
            'Teslim tarihini kaydırabilirseniz özelliği ekleyebiliriz.',
          ],
          ['We could meet you halfway.', 'Ortada buluşabiliriz.'],
          ['That’s a bit outside our budget.', 'Bu bütçemizin biraz dışında.'],
          ['Is there any flexibility on the timeline?', 'Takvimde biraz esneklik var mı?'],
          ['I’ll have to check with my manager.', 'Yöneticimle konuşmam lazım.'],
          ['Let me think about it and get back to you.', 'Biraz düşünüp size döneyim.'],
          ['Could we put that in writing?', 'Bunu yazılı hale getirebilir miyiz?'],
          ['I think we’re getting somewhere.', 'Sanırım bir yere varıyoruz.'],
        ],
      },
    ],
  },
  {
    id: 'travel',
    title: 'Travel',
    intro:
      'Airport, hotel, restaurant, directions, shopping and emergencies. Start with “Excuse me” and finish with “please” and “thanks”.',
    groups: [
      {
        title: 'Airport',
        phrases: [
          ['Where’s the check-in desk for this flight?', 'Bu uçuşun check-in bankosu nerede?'],
          ['Is the flight on time?', 'Uçuş zamanında mı?'],
          ['Is this the right gate for the flight to London?', 'Londra uçuşu için doğru kapı burası mı?'],
          ['I’d like a window seat, please.', 'Cam kenarı bir koltuk istiyorum lütfen.'],
          ['My bag didn’t arrive.', 'Bavulum gelmedi.'],
        ],
      },
      {
        title: 'Hotel',
        phrases: [
          ['I have a booking under the name Demir.', 'Demir adına bir rezervasyonum var.'],
          ['Is breakfast included?', 'Kahvaltı dahil mi?'],
          ['What time is check-out?', 'Çıkış saati kaçta?'],
          ['Could I have a late check-out?', 'Geç çıkış yapabilir miyim?'],
          ['The air conditioning isn’t working.', 'Klima çalışmıyor.'],
          ['Could I get the Wi-Fi password?', 'Wi-Fi şifresini alabilir miyim?'],
        ],
      },
      {
        title: 'Restaurant',
        phrases: [
          ['A table for two, please.', 'İki kişilik bir masa lütfen.'],
          ['What do you recommend?', 'Ne önerirsiniz?'],
          ['I’m allergic to nuts.', 'Kuruyemişe alerjim var.'],
          ['Could we have the bill, please?', 'Hesabı alabilir miyiz lütfen?'],
          ['Can I pay by card?', 'Kartla ödeyebilir miyim?'],
        ],
      },
      {
        title: 'Directions and transport',
        phrases: [
          ['How do I get to the station?', 'İstasyona nasıl giderim?'],
          ['Is it within walking distance?', 'Yürüme mesafesinde mi?'],
          ['Which line should I take?', 'Hangi hatta binmeliyim?'],
          ['Could you show me on the map?', 'Haritada gösterebilir misiniz?'],
          ['A return ticket to the airport, please.', 'Havalimanına gidiş-dönüş bilet lütfen.'],
        ],
      },
      {
        title: 'Shopping',
        phrases: [
          ['How much is this?', 'Bu ne kadar?'],
          ['Do you have this in a larger size?', 'Bunun bir büyük bedeni var mı?'],
          ['Can I try it on?', 'Deneyebilir miyim?'],
          ['I’m just looking, thanks.', 'Sadece bakıyorum, teşekkürler.'],
        ],
      },
      {
        title: 'Emergencies',
        phrases: [
          ['I need a doctor.', 'Doktora ihtiyacım var.'],
          ['I’ve lost my passport.', 'Pasaportumu kaybettim.'],
          ['My bag has been stolen.', 'Çantam çalındı.'],
          ['Please call the police.', 'Lütfen polisi arayın.'],
          ['It’s an emergency.', 'Acil bir durum.'],
        ],
      },
    ],
  },
  {
    id: 'running-business',
    title: 'Running a business',
    intro:
      'Owning a small business means many short calls. Say your price once and wait. Say no with a reason and an option. Ask for money with a date. Keep it calm and clear, even when you are upset.',
    groups: [
      {
        title: 'Introducing your business',
        phrases: [
          [
            'I run a small business that helps shops with their websites.',
            'Küçük bir işletmem var, dükkânlara web siteleri konusunda yardım ediyorum.',
          ],
          [
            'We work mostly with small teams in the UK.',
            'Ağırlıklı olarak İngiltere’deki küçük ekiplerle çalışıyoruz.',
          ],
          ['I saw your name on a list of local suppliers.', 'Adınızı yerel tedarikçiler listesinde gördüm.'],
          ['What is the main problem you want to solve?', 'Çözmek istediğiniz asıl sorun nedir?'],
          ['Would a short call next week work for you?', 'Gelecek hafta kısa bir görüşme size uyar mı?'],
        ],
      },
      {
        title: 'Saying your price',
        phrases: [
          ['The price for this is…', 'Bunun fiyatı…'],
          [
            'This includes setup, changes and support after launch.',
            'Bu fiyata kurulum, değişiklikler ve yayından sonraki destek dahil.',
          ],
          ['That is our standard price for this work.', 'Bu iş için standart fiyatımız bu.'],
          ['Take your time. I’m happy to wait for your answer.', 'Acele etmeyin. Cevabınızı beklerim.'],
          ['Is there anything you would like me to explain?', 'Açıklamamı istediğiniz bir şey var mı?'],
        ],
      },
      {
        title: 'Saying no politely',
        phrases: [
          [
            'I understand the budget is tight, but I can’t go that low.',
            'Bütçenizin dar olduğunu anlıyorum, ama o kadar düşük gidemem.',
          ],
          [
            'I can’t do a discount on this, but I can offer a smaller package.',
            'Bunda indirim yapamam, ama daha küçük bir paket sunabilirim.',
          ],
          ['That’s not something I can do within this price.', 'Bu fiyat içinde bunu yapamam.'],
          [
            'I’d love to help, but I need to charge for that extra work.',
            'Yardımcı olmak isterim, ama bu ek iş için ücret almam gerekiyor.',
          ],
          [
            'Let me know if you want me to send a quote for the extra work.',
            'Ek iş için teklif göndermemi isterseniz bana haber verin.',
          ],
        ],
      },
      {
        title: 'Asking for payment',
        phrases: [
          [
            'I’m writing about invoice number…, which is now overdue.',
            'Vadesi geçen … numaralı faturayla ilgili yazıyorum.',
          ],
          ['Could you confirm the payment date for me?', 'Ödeme tarihini teyit edebilir misiniz?'],
          ['When can we expect the payment to arrive?', 'Ödemenin ne zaman gelmesini bekleyelim?'],
          [
            'If the payment is not received by Friday, I will have to pause the work.',
            'Ödeme cuma gününe kadar gelmezse işi durdurmak zorunda kalacağım.',
          ],
          ['Thank you for your help. I appreciate it.', 'Yardımınız için teşekkür ederim, çok makbule geçti.'],
        ],
      },
      {
        title: 'Owning a mistake',
        phrases: [
          [
            'I made a mistake in the report, and I’m sorry for that.',
            'Raporda bir hata yaptım, bunun için özür dilerim.',
          ],
          [
            'The error was in the formula. It is my fault, not yours.',
            'Hata formüldeydi. Bu benim hatam, sizin değil.',
          ],
          ['I’ve already fixed it. The corrected file is attached.', 'Hatayı düzelttim. Düzeltilmiş dosya ekte.'],
          [
            'I will check every figure again before I send anything else.',
            'Başka bir şey göndermeden önce her rakamı yeniden kontrol edeceğim.',
          ],
          ['Please tell me if anything else looks wrong.', 'Başka bir yanlış gördüğünüz olursa lütfen bana söyleyin.'],
        ],
      },
      {
        title: 'Asking for an introduction',
        phrases: [
          [
            'I’m trying to reach people in logistics. Would you be able to introduce me?',
            'Lojistik alanındaki kişilere ulaşmaya çalışıyorum. Beni biriyle tanıştırabilir misiniz?',
          ],
          [
            'Would you feel comfortable introducing me to someone there?',
            'Beni oradan biriyle tanıştırmak sizin için uygun olur mu?',
          ],
          ['No problem at all if it isn’t the right time.', 'Uygun bir zaman değilse hiç sorun değil.'],
          ['I’ll keep it short and send you a summary first.', 'Kısa tutacağım ve önce size bir özet göndereceğim.'],
        ],
      },
      {
        title: 'Working with suppliers',
        phrases: [
          [
            'Our last order arrived late. Can you tell me what happened?',
            'Son siparişimiz geç geldi. Ne olduğunu söyleyebilir misiniz?',
          ],
          ['Why has the price changed since our last order?', 'Son siparişimizden bu yana fiyat neden değişti?'],
          ['Could you confirm the delivery date in writing?', 'Teslimat tarihini yazılı olarak onaylayabilir misiniz?'],
          [
            'I’d like to place the order today, if the price stays the same.',
            'Fiyat aynı kalırsa siparişi bugün vermek isterim.',
          ],
          [
            'Can we agree on a date for the next review of prices?',
            'Bir sonraki fiyat görüşmesi için bir tarih belirleyebilir miyiz?',
          ],
        ],
      },
    ],
  },
]

export const BANKS: PhraseBank[] = [...BASE_BANKS, ...MORE_BANKS]
